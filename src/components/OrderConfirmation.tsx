import { useEffect, useRef } from 'react';
import type { Order } from '../types';
import { formatINR } from '../utils/currency';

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
      className="mx-auto max-w-xl rounded-xl border border-emerald-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="space-y-2 border-b border-stone-200 pb-4">
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
          Order Confirmed
        </span>
        <h2
          id="confirmation-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold text-stone-900 outline-none sm:text-2xl"
        >
          Meal coupon order placed
        </h2>
        <p className="text-sm text-stone-700">
          Show your order number at the dining hall counter to collect your meal coupons.
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-lg bg-stone-50 p-3">
          <dt className="text-xs font-medium text-stone-600 uppercase">Order number</dt>
          <dd className="mt-1 text-lg font-bold text-orange-800 break-words">
            {order.orderNumber}
          </dd>
        </div>

        <div className="rounded-lg bg-stone-50 p-3">
          <dt className="text-xs font-medium text-stone-600 uppercase">Total paid</dt>
          <dd className="mt-1 text-lg font-bold text-stone-900">{formatINR(order.total)}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-stone-600 uppercase">Dining hall</dt>
          <dd className="mt-0.5 font-semibold text-stone-900 break-words">
            {order.diningHallName}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-stone-600 uppercase">Meal date</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{order.date}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-stone-600 uppercase">Pilgrim name</dt>
          <dd className="mt-0.5 font-semibold text-stone-900 break-words">{order.pilgrimName}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-stone-600 uppercase">Phone number</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{order.phone}</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-stone-200 pt-4">
        <h3 className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
          Coupons ordered
        </h3>
        <ul className="mt-2 divide-y divide-stone-100 text-sm">
          {order.items.map((item) => (
            <li key={item.mealId} className="flex items-start justify-between gap-2 py-2">
              <span className="min-w-0 text-stone-800 break-words">
                {item.quantity} × {item.name}
              </span>
              <span className="shrink-0 font-semibold text-stone-900">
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
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-orange-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-900 sm:w-auto"
        >
          Place another order
        </button>
      </div>
    </section>
  );
}
