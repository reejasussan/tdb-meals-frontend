import type {
  Centre,
  CreateOrderRequest,
  DiningHall,
  GetOrdersQuery,
  Meal,
  MockApiConfig,
  Order,
  OrderItem,
  PaginatedOrders,
} from '../types';
import { isPastLocalDate } from '../utils/date';
import { getPilgrimNameError } from '../utils/name';
import { isValidPhone, normalizePhone } from '../utils/phone';
import { buildSeedOrders, SEED_CENTRES, SEED_DINING_HALLS, SEED_MEALS } from './seed';

export class ApiError extends Error {
  readonly code: string;

  constructor(message: string, code = 'NETWORK_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

const DEFAULT_CONFIG: MockApiConfig = {
  minDelayMs: 200,
  maxDelayMs: 1000,
  failureRate: 0.1,
};

let config: MockApiConfig = { ...DEFAULT_CONFIG };
let ordersStore: Order[] = buildSeedOrders();
let nextOrderSequence = 2001;
const idempotencyCache = new Map<string, Order>();

export function configureMockApi(partial: Partial<MockApiConfig>): void {
  const next: MockApiConfig = {
    ...config,
    ...partial,
  };
  if (next.minDelayMs < 0 || next.maxDelayMs < next.minDelayMs) {
    throw new Error('Invalid mock API delay bounds.');
  }
  if (next.failureRate < 0 || next.failureRate > 1) {
    throw new Error('Mock API failureRate must be between 0 and 1.');
  }
  config = next;
}

export function getMockApiConfig(): MockApiConfig {
  return { ...config };
}

export function resetMockDb(): void {
  ordersStore = buildSeedOrders();
  nextOrderSequence = 2001;
  idempotencyCache.clear();
  config = { ...DEFAULT_CONFIG };
}

function cloneOrder(order: Order): Order {
  return {
    ...order,
    items: order.items.map((item) => ({ ...item })),
  };
}

function randomDelayMs(): number {
  const span = config.maxDelayMs - config.minDelayMs;
  return config.minDelayMs + Math.floor(Math.random() * (span + 1));
}

async function simulateNetwork(): Promise<void> {
  const delay = randomDelayMs();
  if (delay > 0) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, delay);
    });
  }
  if (Math.random() < config.failureRate) {
    throw new ApiError(
      'Unable to reach the meal booking service. Please try again.',
      'NETWORK_ERROR',
    );
  }
}

export async function getCentres(): Promise<Centre[]> {
  await simulateNetwork();
  return SEED_CENTRES.map((centre) => ({ ...centre }));
}

export async function getMeals(centreId: string): Promise<Meal[]> {
  await simulateNetwork();
  const exists = SEED_CENTRES.some((centre) => centre.id === centreId);
  if (!exists) {
    throw new ApiError('Pilgrim centre not found.', 'NOT_FOUND');
  }
  return SEED_MEALS.filter((meal) => meal.centreId === centreId).map((meal) => ({ ...meal }));
}

export async function getDiningHalls(centreId: string): Promise<DiningHall[]> {
  await simulateNetwork();
  const exists = SEED_CENTRES.some((centre) => centre.id === centreId);
  if (!exists) {
    throw new ApiError('Pilgrim centre not found.', 'NOT_FOUND');
  }
  return SEED_DINING_HALLS.filter((hall) => hall.centreId === centreId).map((hall) => ({
    ...hall,
  }));
}

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  await simulateNetwork();

  if (request.idempotencyKey) {
    const existing = idempotencyCache.get(request.idempotencyKey);
    if (existing) {
      return cloneOrder(existing);
    }
  }

  const centre = SEED_CENTRES.find((item) => item.id === request.centreId);
  if (!centre) {
    throw new ApiError('Selected pilgrim centre does not exist.', 'VALIDATION_ERROR');
  }

  const hall = SEED_DINING_HALLS.find(
    (item) => item.id === request.diningHallId && item.centreId === request.centreId,
  );
  if (!hall) {
    throw new ApiError('Selected dining hall is not valid for this centre.', 'VALIDATION_ERROR');
  }

  const nameError = getPilgrimNameError(request.pilgrimName);
  if (nameError) {
    throw new ApiError(nameError, 'VALIDATION_ERROR');
  }
  const trimmedName = request.pilgrimName.trim();

  if (!isValidPhone(request.phone)) {
    throw new ApiError(
      'Enter exactly 10 digits with no spaces, letters, or special characters.',
      'VALIDATION_ERROR',
    );
  }
  const normalizedPhone = request.phone;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(request.date) || isPastLocalDate(request.date)) {
    throw new ApiError('Meal date must be today or a future date.', 'VALIDATION_ERROR');
  }

  if (request.items.length === 0) {
    throw new ApiError('Add at least one meal to place an order.', 'VALIDATION_ERROR');
  }

  const resolvedItems: OrderItem[] = [];
  for (const reqItem of request.items) {
    if (!Number.isInteger(reqItem.quantity) || reqItem.quantity < 1) {
      throw new ApiError('Meal quantity must be a positive integer.', 'VALIDATION_ERROR');
    }
    const meal = SEED_MEALS.find(
      (candidate) => candidate.id === reqItem.mealId && candidate.centreId === request.centreId,
    );
    if (!meal) {
      throw new ApiError('One of the selected meals does not exist.', 'VALIDATION_ERROR');
    }
    if (!meal.active) {
      throw new ApiError(`"${meal.name}" is currently unavailable for ordering.`, 'VALIDATION_ERROR');
    }
    resolvedItems.push({
      mealId: meal.id,
      name: meal.name,
      unitPrice: meal.price,
      quantity: reqItem.quantity,
    });
  }

  const total = resolvedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const seq = nextOrderSequence;
  nextOrderSequence += 1;

  const order: Order = {
    id: `order-${seq}`,
    orderNumber: `TDB-${seq}`,
    centreId: centre.id,
    diningHallId: hall.id,
    diningHallName: hall.name,
    pilgrimName: trimmedName,
    phone: normalizedPhone,
    date: request.date,
    items: resolvedItems,
    total,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  ordersStore.unshift(order);

  if (request.idempotencyKey) {
    idempotencyCache.set(request.idempotencyKey, order);
  }

  return cloneOrder(order);
}

export async function getOrders(query: GetOrdersQuery = {}): Promise<PaginatedOrders> {
  await simulateNetwork();

  const pageSize = query.pageSize && query.pageSize > 0 ? Math.floor(query.pageSize) : 10;
  const requestedPage = query.page && query.page > 0 ? Math.floor(query.page) : 1;
  const normalizedPhoneQuery = query.phone ? normalizePhone(query.phone) : '';

  const filtered = ordersStore
    .filter((order) => {
      if (query.date && order.date !== query.date) {
        return false;
      }
      if (query.status && query.status !== 'all' && order.status !== query.status) {
        return false;
      }
      if (normalizedPhoneQuery && !order.phone.includes(normalizedPhoneQuery)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map(cloneOrder);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function cancelOrder(orderId: string): Promise<Order> {
  await simulateNetwork();

  const order = ordersStore.find((item) => item.id === orderId);
  if (!order) {
    throw new ApiError('Order not found.', 'NOT_FOUND');
  }
  if (order.status === 'cancelled') {
    throw new ApiError('Order is already cancelled.', 'INVALID_STATE');
  }
  if (order.status === 'collected') {
    throw new ApiError('Collected orders cannot be cancelled.', 'INVALID_STATE');
  }

  order.status = 'cancelled';
  return cloneOrder(order);
}
