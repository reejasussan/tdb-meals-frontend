import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cancelOrder, getOrders } from '../api';
import type { Order, OrderStatus, PaginatedOrders } from '../types';
import { formatINR } from '../utils/currency';
import { ConfirmDialog } from './ConfirmDialog';
import { ErrorBanner } from './ErrorBanner';
import { StatusBadge, type StatusTone } from './StatusBadge';

const PAGE_SIZE = 10;

type StatusFilter = OrderStatus | 'all';

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'collected', label: 'Collected' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE_MAP: Record<OrderStatus, { tone: StatusTone; label: string }> = {
  confirmed: { tone: 'pending', label: 'Confirmed' },
  collected: { tone: 'success', label: 'Collected' },
  cancelled: { tone: 'cancelled', label: 'Cancelled' },
};

function parseStatusParam(raw: string | null): StatusFilter {
  if (raw === 'confirmed' || raw === 'collected' || raw === 'cancelled') {
    return raw;
  }
  return 'all';
}

function parsePageParam(raw: string | null): number {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    return 1;
  }
  return num;
}

export function OrdersListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dateFilter = searchParams.get('date') ?? '';
  const statusFilter = parseStatusParam(searchParams.get('status'));
  const phoneFilter = searchParams.get('phone') ?? '';
  const currentPage = parsePageParam(searchParams.get('page'));

  const [data, setData] = useState<PaginatedOrders | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getOrders({
      date: dateFilter || undefined,
      status: statusFilter,
      phone: phoneFilter || undefined,
      page: currentPage,
      pageSize: PAGE_SIZE,
    })
      .then((result) => {
        if (cancelled) return;
        setData(result);
        // Normalize URL if the requested page exceeded available pages
        if (result.page !== currentPage) {
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              if (result.page <= 1) {
                next.delete('page');
              } else {
                next.set('page', String(result.page));
              }
              return next;
            },
            { replace: true },
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Unable to load orders.';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dateFilter, statusFilter, phoneFilter, currentPage, attempt, setSearchParams]);

  function updateFilter(key: 'date' | 'status' | 'phone', value: string) {
    setCancelError(null);
    setStatusNotice(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const shouldDelete = !value || (key === 'status' && value === 'all');
      if (shouldDelete) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      // Reset pagination to page 1 whenever a filter changes
      next.delete('page');
      return next;
    });
  }

  function handleClearFilters() {
    setCancelError(null);
    setStatusNotice(null);
    setSearchParams({});
  }

  function handlePageChange(nextPage: number) {
    setCancelError(null);
    setStatusNotice(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) {
        next.delete('page');
      } else {
        next.set('page', String(nextPage));
      }
      return next;
    });
  }

  async function handleConfirmCancel() {
    if (!orderToCancel || isCancelling) return;
    setIsCancelling(true);
    setCancelError(null);
    setStatusNotice(null);

    try {
      const updated = await cancelOrder(orderToCancel.id);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
        };
      });
      setStatusNotice(`Order ${updated.orderNumber} has been cancelled.`);
      setOrderToCancel(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to cancel this order.';
      setCancelError(message);
      setOrderToCancel(null);
    } finally {
      setIsCancelling(false);
    }
  }

  const hasActiveFilters = Boolean(dateFilter || statusFilter !== 'all' || phoneFilter);
  const orders = data?.items ?? [];
  const totalOrders = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const displayPage = data?.page ?? currentPage;

  return (
    <section aria-labelledby="orders-heading" className="space-y-6">
      <div className="space-y-1">
        <h2 id="orders-heading" className="text-xl font-bold text-primary-dark sm:text-2xl">
          Staff Orders List
        </h2>
        <p className="text-sm text-text-muted">
          Look up pilgrim meal coupon orders by date, status, or mobile number.
        </p>
      </div>

      <div className="tdb-card grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[180px_180px_minmax(0,1fr)_auto] lg:items-end">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="orders-date-filter" className="block text-sm font-semibold text-primary-dark">
            Date
          </label>
          <input
            id="orders-date-filter"
            type="date"
            value={dateFilter}
            onChange={(event) => updateFilter('date', event.target.value)}
            className="tdb-input"
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label htmlFor="orders-status-filter" className="block text-sm font-semibold text-primary-dark">
            Status
          </label>
          <select
            id="orders-status-filter"
            value={statusFilter}
            onChange={(event) => updateFilter('status', event.target.value)}
            className="tdb-input"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 space-y-1.5 sm:col-span-2 lg:col-span-1">
          <label htmlFor="orders-phone-search" className="block text-sm font-semibold text-primary-dark">
            Search by phone
          </label>
          <input
            id="orders-phone-search"
            type="search"
            inputMode="tel"
            value={phoneFilter}
            onChange={(event) => updateFilter('phone', event.target.value)}
            placeholder="e.g. 9847011223"
            className="tdb-input"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="tdb-btn-secondary min-h-11 sm:col-span-2 lg:col-span-1"
          >
            Clear filters
          </button>
        )}
      </div>

      {statusNotice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-status-success-border bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success-text"
        >
          {statusNotice}
        </p>
      )}

      {cancelError && <ErrorBanner message={cancelError} />}

      {loading && (
        <div role="status" aria-live="polite" className="space-y-3">
          <p className="text-sm font-medium text-text-muted">Loading orders...</p>
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              aria-hidden="true"
              className="h-24 animate-pulse rounded-xl border border-border-subtle bg-input-bg"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <ErrorBanner message={error} onRetry={() => setAttempt((count) => count + 1)} />
      )}

      {!loading && !error && (
        <div className="space-y-4">
          <p aria-live="polite" className="text-sm text-text-muted">
            {totalOrders === 0
              ? 'No orders match the selected filters.'
              : `Showing ${orders.length} of ${totalOrders} ${
                  totalOrders === 1 ? 'order' : 'orders'
                } (page ${displayPage} of ${totalPages}).`}
          </p>

          {orders.length === 0 ? (
            <div className="tdb-card p-6 text-center">
              <p className="text-sm text-text-muted">
                {hasActiveFilters
                  ? 'Try clearing or adjusting your date, status, or phone filters.'
                  : 'No orders have been placed yet.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="tdb-btn-secondary mt-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {orders.map((order) => {
                const badge = STATUS_BADGE_MAP[order.status];
                const mealSummary = order.items
                  .map((item) => `${item.quantity} × ${item.name}`)
                  .join(', ');

                return (
                  <li
                    key={order.id}
                    className="tdb-card grid grid-cols-1 gap-3 p-4 md:grid-cols-[120px_minmax(0,1.1fr)_minmax(0,1.4fr)_100px_115px_auto] md:items-center md:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-muted md:hidden">Order / Date</p>
                      <p className="text-sm font-bold text-primary">{order.orderNumber}</p>
                      <p className="text-xs text-text-muted">{order.date}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-muted md:hidden">Pilgrim</p>
                      <p className="text-sm font-semibold text-primary-dark break-words">
                        {order.pilgrimName}
                      </p>
                      <p className="text-xs text-text-muted">{order.phone}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-muted md:hidden">Meal types</p>
                      <p className="text-sm text-primary-dark break-words">{mealSummary}</p>
                      <p className="text-xs text-text-muted break-words">{order.diningHallName}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-muted md:hidden">Total</p>
                      <p className="tdb-price text-sm">{formatINR(order.total)}</p>
                    </div>

                    <div className="min-w-0">
                      <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                    </div>

                    <div className="flex md:justify-end">
                      {order.status === 'confirmed' ? (
                        <button
                          type="button"
                          onClick={() => setOrderToCancel(order)}
                          aria-label={`Cancel order ${order.orderNumber} for ${order.pilgrimName}`}
                          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-status-cancelled-border bg-status-cancelled-bg px-3 py-1.5 text-xs font-semibold text-status-cancelled-text transition-colors hover:opacity-85"
                        >
                          Cancel order
                        </button>
                      ) : (
                        <span className="text-xs text-text-muted md:px-2">—</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Orders pagination"
              className="flex flex-wrap items-center justify-between gap-3 pt-2"
            >
              <button
                type="button"
                onClick={() => handlePageChange(displayPage - 1)}
                disabled={displayPage <= 1}
                className="tdb-btn-secondary"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-text-muted">
                Page {displayPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(displayPage + 1)}
                disabled={displayPage >= totalPages}
                className="tdb-btn-secondary"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      )}

      <ConfirmDialog
        open={orderToCancel !== null}
        title="Cancel order?"
        description={
          orderToCancel
            ? `Cancel ${orderToCancel.orderNumber} for ${orderToCancel.pilgrimName} (${formatINR(
                orderToCancel.total,
              )})? This cannot be undone.`
            : ''
        }
        confirmLabel="Confirm cancel"
        isConfirming={isCancelling}
        onConfirm={() => {
          void handleConfirmCancel();
        }}
        onCancel={() => {
          if (!isCancelling) setOrderToCancel(null);
        }}
      />
    </section>
  );
}
