export interface CartItem {
  mealId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface PersistedCart {
  centreId: string;
  items: CartItem[];
}

export const CART_STORAGE_KEY = 'tdb_meals_cart_v1';
export const MIN_ITEM_QTY = 1;
export const MAX_ITEM_QTY = 50;

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.mealId === 'string' &&
    candidate.mealId.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.length > 0 &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    candidate.price >= 0 &&
    typeof candidate.quantity === 'number' &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity >= MIN_ITEM_QTY &&
    candidate.quantity <= MAX_ITEM_QTY
  );
}

export function loadPersistedCart(): PersistedCart | null {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    if (typeof record.centreId !== 'string' || !Array.isArray(record.items)) {
      return null;
    }

    const items = record.items.filter(isValidCartItem);
    if (items.length === 0) return null;

    return { centreId: record.centreId, items };
  } catch {
    return null;
  }
}

export function savePersistedCart(cart: PersistedCart): void {
  try {
    if (cart.items.length === 0) {
      window.localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearPersistedCart(): void {
  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function calculateCartTotal(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calculateCartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
