import { useEffect, useMemo, useRef, useState } from 'react';
import { createOrder, getCentres, getMeals } from '../api';
import type { Centre, Meal, Order } from '../types';
import {
  calculateCartCount,
  calculateCartTotal,
  clearPersistedCart,
  loadPersistedCart,
  MAX_ITEM_QTY,
  MIN_ITEM_QTY,
  savePersistedCart,
  type CartItem,
} from '../utils/cartStorage';
import { formatINR } from '../utils/currency';
import { CartSummary } from './CartSummary';
import { ErrorBanner } from './ErrorBanner';
import { MapPinIcon } from './MapPinIcon';
import { OrderConfirmation } from './OrderConfirmation';
import { OrderForm, type OrderFormValues } from './OrderForm';
import { StatusBadge } from './StatusBadge';

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function MealsListPage() {
  const initialCartRef = useRef<ReturnType<typeof loadPersistedCart> | undefined>(undefined);
  if (initialCartRef.current === undefined) {
    initialCartRef.current = loadPersistedCart();
  }

  const [centres, setCentres] = useState<Centre[]>([]);
  const [selectedCentreId, setSelectedCentreId] = useState<string>(
    () => initialCartRef.current?.centreId ?? '',
  );
  const [centresLoading, setCentresLoading] = useState(true);
  const [centresError, setCentresError] = useState<string | null>(null);
  const [centresAttempt, setCentresAttempt] = useState(0);

  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [mealsError, setMealsError] = useState<string | null>(null);
  const [mealsAttempt, setMealsAttempt] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(
    () => initialCartRef.current?.items ?? [],
  );
  const [pendingCentreId, setPendingCentreId] = useState<string | null>(null);
  const [cartHydrated, setCartHydrated] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const isSubmittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setCentresLoading(true);
    setCentresError(null);

    getCentres()
      .then((data) => {
        if (cancelled) return;
        setCentres(data);
        const savedCentreId = initialCartRef.current?.centreId ?? '';
        const hasValidSavedCentre =
          savedCentreId !== '' && data.some((c) => c.id === savedCentreId);

        if (savedCentreId && !hasValidSavedCentre) {
          // Saved cart referenced an unknown centre; clear it outside state updater
          setCartItems([]);
          clearPersistedCart();
          initialCartRef.current = null;
        }

        setSelectedCentreId((current) => {
          if (current && data.some((c) => c.id === current)) {
            return current;
          }
          return data[0]?.id ?? '';
        });
        setCartHydrated(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load pilgrim centres.';
        setCentresError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setCentresLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [centresAttempt]);

  useEffect(() => {
    if (!cartHydrated || !selectedCentreId) return;
    savePersistedCart({ centreId: selectedCentreId, items: cartItems });
  }, [cartHydrated, selectedCentreId, cartItems]);

  useEffect(() => {
    if (!selectedCentreId) {
      setMeals([]);
      setMealsError(null);
      setMealsLoading(false);
      return;
    }

    let cancelled = false;
    setMeals([]);
    setMealsLoading(true);
    setMealsError(null);

    getMeals(selectedCentreId)
      .then((data) => {
        if (cancelled) return;
        setMeals(data);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load meal types.';
        setMealsError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setMealsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCentreId, mealsAttempt]);

  const selectedCentre = useMemo(
    () => centres.find((centre) => centre.id === selectedCentreId) ?? null,
    [centres, selectedCentreId],
  );

  const pendingCentre = useMemo(
    () => (pendingCentreId ? centres.find((centre) => centre.id === pendingCentreId) ?? null : null),
    [centres, pendingCentreId],
  );

  const filteredMeals = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const matching = normalized
      ? meals.filter((meal) => meal.name.toLowerCase().includes(normalized))
      : meals;

    return [...matching].sort((a, b) => Number(b.active) - Number(a.active));
  }, [meals, searchQuery]);

  const cartQuantityByMealId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cartItems) {
      map.set(item.mealId, item.quantity);
    }
    return map;
  }, [cartItems]);

  function handleCentreChange(nextCentreId: string) {
    if (nextCentreId === selectedCentreId) return;
    if (cartItems.length > 0) {
      setPendingCentreId(nextCentreId);
      return;
    }
    setPendingCentreId(null);
    setSelectedCentreId(nextCentreId);
    setSearchQuery('');
  }

  function handleConfirmCentreSwitch() {
    if (!pendingCentreId) return;
    setCartItems([]);
    clearPersistedCart();
    setSelectedCentreId(pendingCentreId);
    setPendingCentreId(null);
    setSearchQuery('');
    setSubmitError(null);
    idempotencyKeyRef.current = null;
  }

  function handleCancelCentreSwitch() {
    setPendingCentreId(null);
  }

  function handleClearSearch() {
    setSearchQuery('');
    searchInputRef.current?.focus();
  }

  function handleAddToCart(meal: Meal) {
    if (!meal.active) return;
    idempotencyKeyRef.current = null;
    setSubmitError(null);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.mealId === meal.id);
      if (existing) {
        if (existing.quantity >= MAX_ITEM_QTY) return prev;
        return prev.map((item) =>
          item.mealId === meal.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { mealId: meal.id, name: meal.name, price: meal.price, quantity: 1 }];
    });
  }

  function handleUpdateQuantity(mealId: string, nextQuantity: number) {
    idempotencyKeyRef.current = null;
    setSubmitError(null);
    const clamped = Math.max(MIN_ITEM_QTY, Math.min(MAX_ITEM_QTY, nextQuantity));
    setCartItems((prev) =>
      prev.map((item) => (item.mealId === mealId ? { ...item, quantity: clamped } : item)),
    );
  }

  function handleRemoveItem(mealId: string) {
    idempotencyKeyRef.current = null;
    setSubmitError(null);
    setCartItems((prev) => prev.filter((item) => item.mealId !== mealId));
  }

  function handleFormFieldEdited() {
    idempotencyKeyRef.current = null;
    if (submitError) {
      setSubmitError(null);
    }
  }

  async function handleSubmitOrder(values: OrderFormValues): Promise<void> {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    try {
      const order = await createOrder({
        centreId: selectedCentreId,
        diningHallId: values.diningHallId,
        pilgrimName: values.pilgrimName,
        phone: values.phone,
        date: values.date,
        items: cartItems.map((item) => ({
          mealId: item.mealId,
          quantity: item.quantity,
        })),
        idempotencyKey: idempotencyKeyRef.current,
      });

      setConfirmedOrder(order);
      setCartItems([]);
      clearPersistedCart();
      idempotencyKeyRef.current = null;
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to place your order. Please try again.';
      setSubmitError(message);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleStartNewOrder() {
    setConfirmedOrder(null);
    setSubmitError(null);
    idempotencyKeyRef.current = null;
  }

  if (confirmedOrder) {
    return (
      <OrderConfirmation
        order={confirmedOrder}
        onStartNewOrder={handleStartNewOrder}
      />
    );
  }

  return (
    <section aria-labelledby="meals-heading" className="space-y-6">
      <div className="space-y-1">
        <h2 id="meals-heading" className="text-xl font-bold text-primary-dark sm:text-2xl">
          Vegetarian Meal Coupons
        </h2>
        <p className="text-sm text-text-muted">
          Choose a pilgrim centre to browse available vegetarian meal types and place a coupon
          order.
        </p>
      </div>

      {cartItems.length > 0 && (
        <a
          href="#cart-heading"
          className="tdb-btn-secondary w-full justify-between lg:hidden"
        >
          <span>
            Cart: {calculateCartCount(cartItems)}{' '}
            {calculateCartCount(cartItems) === 1 ? 'coupon' : 'coupons'} ·{' '}
            {formatINR(calculateCartTotal(cartItems))}
          </span>
          <span aria-hidden="true">Jump to cart ↓</span>
        </a>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <div className="tdb-card grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="centre-select"
                className="block text-sm font-semibold text-primary-dark"
              >
                Pilgrim centre
              </label>
              <select
                id="centre-select"
                value={selectedCentreId}
                onChange={(event) => handleCentreChange(event.target.value)}
                disabled={centresLoading || centres.length === 0}
                className="tdb-input"
              >
                {centresLoading && <option value="">Loading centres...</option>}
                {!centresLoading && centres.length === 0 && (
                  <option value="">No centres available</option>
                )}
                {centres.map((centre) => (
                  <option key={centre.id} value={centre.id}>
                    {centre.name}
                  </option>
                ))}
              </select>
              {selectedCentre && (
                <p className="flex items-center gap-1.5 text-xs text-text-muted">
                  <MapPinIcon className="h-3.5 w-3.5 text-slate-400" />
                  <span>{selectedCentre.location}</span>
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-1.5">
              <label htmlFor="meal-search" className="block text-sm font-semibold text-primary-dark">
                Search meals
              </label>
              <div className="flex gap-2">
                <input
                  ref={searchInputRef}
                  id="meal-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="e.g. Lunch, Breakfast, Dosa"
                  disabled={!selectedCentreId || mealsLoading}
                  className="tdb-input min-w-0 flex-1"
                />
                {searchQuery !== '' && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="tdb-btn-secondary min-h-11 shrink-0 px-3"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {pendingCentre && (
            <div
              role="region"
              aria-label="Confirm centre switch"
              className="space-y-3 rounded-xl border border-status-pending-border bg-status-pending-bg p-4 text-status-pending-text"
            >
              <p className="text-sm font-medium">
                Switching to <strong>{pendingCentre.name}</strong> will clear your current cart.
                Continue?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleConfirmCentreSwitch}
                  className="tdb-btn-primary px-3.5"
                >
                  Switch &amp; clear cart
                </button>
                <button
                  type="button"
                  onClick={handleCancelCentreSwitch}
                  className="tdb-btn-secondary px-3.5"
                >
                  Keep current centre
                </button>
              </div>
            </div>
          )}

          {centresError && (
            <ErrorBanner
              message={centresError}
              onRetry={() => setCentresAttempt((count) => count + 1)}
            />
          )}

          {!centresLoading && !centresError && centres.length === 0 && (
            <div className="tdb-card p-6 text-center text-sm text-text-muted">
              No pilgrim centres are currently listed.
            </div>
          )}

          {!centresError && selectedCentreId && mealsLoading && (
            <div role="status" aria-live="polite" className="space-y-3">
              <p className="text-sm font-medium text-text-muted">Loading meals...</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    aria-hidden="true"
                    className="h-28 animate-pulse rounded-xl border border-border-subtle bg-input-bg"
                  />
                ))}
              </div>
            </div>
          )}

          {!centresError && !mealsLoading && mealsError && (
            <ErrorBanner
              message={mealsError}
              onRetry={() => setMealsAttempt((count) => count + 1)}
            />
          )}

          {!centresError && !mealsLoading && !mealsError && selectedCentreId && (
            <div className="space-y-3">
              <p aria-live="polite" className="text-sm text-text-muted">
                {filteredMeals.length === 0
                  ? searchQuery.trim()
                    ? `No meals match "${searchQuery.trim()}".`
                    : 'No meals are available at this centre.'
                  : `Showing ${filteredMeals.length} ${filteredMeals.length === 1 ? 'meal' : 'meals'}${
                      selectedCentre ? ` at ${selectedCentre.name}` : ''
                    }.`}
              </p>

              {filteredMeals.length === 0 ? (
                <div className="tdb-card p-6 text-center">
                  <p className="text-sm text-text-muted">
                    {searchQuery.trim()
                      ? 'Try a different keyword or clear the search filter.'
                      : 'Please check back later or choose another pilgrim centre.'}
                  </p>
                  {searchQuery !== '' && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="tdb-btn-secondary mt-4"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              ) : (
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredMeals.map((meal) => {
                    const inCartQty = cartQuantityByMealId.get(meal.id) ?? 0;
                    return (
                      <li
                        key={meal.id}
                        className={`flex min-w-0 flex-col justify-between gap-3 rounded-xl border p-4 ${
                          meal.active
                            ? 'border-border-subtle bg-card shadow-xs'
                            : 'border-border-subtle bg-input-bg'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3
                              className={`min-w-0 text-base font-semibold break-words ${
                                meal.active ? 'text-primary-dark' : 'text-text-muted'
                              }`}
                            >
                              {meal.name}
                            </h3>
                            <span
                              className={`shrink-0 text-base ${
                                meal.active ? 'tdb-price' : 'font-bold text-text-muted tabular-nums'
                              }`}
                            >
                              {formatINR(meal.price)}
                            </span>
                          </div>
                          <p className="text-sm text-text-muted break-words">{meal.description}</p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                          {meal.active ? (
                            <>
                              <StatusBadge tone="success">Available</StatusBadge>
                              <button
                                type="button"
                                onClick={() => handleAddToCart(meal)}
                                disabled={inCartQty >= MAX_ITEM_QTY}
                                aria-label={
                                  inCartQty > 0
                                    ? `Add another ${meal.name} (${inCartQty} in cart)`
                                    : `Add ${meal.name} to cart`
                                }
                                className="tdb-btn-primary px-3.5 text-xs"
                              >
                                {inCartQty > 0 ? `Add (+1) · ${inCartQty}` : 'Add to cart'}
                              </button>
                            </>
                          ) : (
                            <>
                              <StatusBadge tone="neutral">Unavailable</StatusBadge>
                              <span className="text-xs font-medium text-text-muted">
                                Not offered for ordering
                              </span>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <aside className="min-w-0 space-y-5">
          <CartSummary
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
          />
          <OrderForm
            centreId={selectedCentreId}
            cartIsEmpty={cartItems.length === 0}
            isSubmitting={isSubmitting}
            submitError={submitError}
            onSubmitOrder={(values) => handleSubmitOrder(values)}
            onClearSubmitError={handleFormFieldEdited}
          />
        </aside>
      </div>
    </section>
  );
}
