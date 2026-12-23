import {
  calculateCartCount,
  calculateCartTotal,
  MAX_ITEM_QTY,
  MIN_ITEM_QTY,
  type CartItem,
} from '../utils/cartStorage';
import { formatINR } from '../utils/currency';

interface CartSummaryProps {
  items: readonly CartItem[];
  onUpdateQuantity: (mealId: string, nextQuantity: number) => void;
  onRemoveItem: (mealId: string) => void;
}

export function CartSummary({
  items,
  onUpdateQuantity,
  onRemoveItem,
}: CartSummaryProps) {
  const total = calculateCartTotal(items);
  const totalCount = calculateCartCount(items);

  return (
    <section
      aria-labelledby="cart-heading"
      className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <h3 id="cart-heading" className="text-base font-bold text-stone-900">
          Your Cart
        </h3>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
          {totalCount} {totalCount === 1 ? 'coupon' : 'coupons'}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-5 text-sm text-stone-700">
          Your cart is empty. Add available vegetarian meals from the list to begin an order.
        </p>
      ) : (
        <div className="space-y-4 pt-3">
          <ul className="divide-y divide-stone-200">
            {items.map((item) => {
              const lineTotal = item.price * item.quantity;
              return (
                <li key={item.mealId} className="space-y-2.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900 break-words">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-600">{formatINR(item.price)} each</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-stone-900">
                      {formatINR(lineTotal)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-stone-300 bg-stone-50">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.mealId, item.quantity - 1)}
                        disabled={item.quantity <= MIN_ITEM_QTY}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-l-lg text-base font-bold text-stone-900 hover:bg-stone-200 disabled:cursor-not-allowed disabled:text-stone-400"
                      >
                        −
                      </button>
                      <span
                        aria-live="polite"
                        aria-label={`Quantity of ${item.name}`}
                        className="min-w-8 px-2 text-center text-sm font-semibold text-stone-900"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.mealId, item.quantity + 1)}
                        disabled={item.quantity >= MAX_ITEM_QTY}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-r-lg text-base font-bold text-stone-900 hover:bg-stone-200 disabled:cursor-not-allowed disabled:text-stone-400"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.mealId)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="inline-flex min-h-10 items-center justify-center rounded-lg px-2.5 text-xs font-semibold text-red-800 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between gap-2 border-t border-stone-200 pt-3">
            <span className="text-sm font-semibold text-stone-900">Order total</span>
            <span
              aria-live="polite"
              className="text-lg font-bold text-orange-800"
            >
              {formatINR(total)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
