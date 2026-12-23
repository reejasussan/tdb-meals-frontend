import { useEffect, useRef } from 'react';
import type { Order } from '../types';
import { formatINR } from '../utils/currency';
import { StatusBadge } from './StatusBadge';

interface OrderConfirmationProps {
  order: Order;
  onStartNewOrder: () => void;
}

export function OrderConfirmation({ order, onStartNewOrder }: OrderConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="confirmation-heading"
      role="status"
      aria-live="polite"
      className="tdb-card mx-auto max-w-xl border-status-success-border p-5 sm:p-6"
    >
      <div className="space-y-2 border-b border-border-subtle pb-4">
        <StatusBadge tone="success">Order Confirmed</StatusBadge>
        <h2
          id="confirmation-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold text-primary-dark outline-none sm:text-2xl"
        >
          Meal coupon order placed
        </h2>
        <p className="text-sm text-text-muted">
          Show your order number at the dining hall counter to collect your meal coupons.
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-lg border border-border-subtle bg-input-bg p-3">
          <dt className="text-xs font-medium text-text-muted uppercase">Order number</dt>
          <dd className="mt-1 text-lg font-bold text-primary break-words">{order.orderNumber}</dd>
        </div>

        <div className="rounded-lg border border-border-subtle bg-input-bg p-3">
          <dt className="text-xs font-medium text-text-muted uppercase">Total paid</dt>
          <dd className="tdb-price mt-1 text-lg">{formatINR(order.total)}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-text-muted uppercase">Dining hall</dt>
          <dd className="mt-0.5 font-semibold text-primary-dark break-words">
            {order.diningHallName}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-text-muted uppercase">Meal date</dt>
          <dd className="mt-0.5 font-semibold text-primary-dark">{order.date}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-text-muted uppercase">Pilgrim name</dt>
          <dd className="mt-0.5 font-semibold text-primary-dark break-words">
            {order.pilgrimName}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-text-muted uppercase">Phone number</dt>
          <dd className="mt-0.5 font-semibold text-primary-dark">{order.phone}</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-border-subtle pt-4">
        <h3 className="text-xs font-semibold tracking-wide text-text-muted uppercase">
          Coupons ordered
        </h3>
        <ul className="mt-2 divide-y divide-border-subtle text-sm">
          {order.items.map((item) => (
            <li key={item.mealId} className="flex items-start justify-between gap-2 py-2">
              <span className="min-w-0 text-primary-dark break-words">
                {item.quantity} × {item.name}
              </span>
              <span className="tdb-price shrink-0">
                {formatINR(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onStartNewOrder}
          className="tdb-btn-primary min-h-11 w-full py-2.5 sm:w-auto"
        >
          Place another order
        </button>
      </div>
    </section>
  );
}
