export interface Centre {
  id: string;
  name: string;
  location: string;
}

export interface Meal {
  id: string;
  centreId: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
}

export interface DiningHall {
  id: string;
  centreId: string;
  name: string;
  capacity: number;
}

export type OrderStatus = 'confirmed' | 'collected' | 'cancelled';

export interface OrderItem {
  mealId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  centreId: string;
  diningHallId: string;
  diningHallName: string;
  pilgrimName: string;
  phone: string;
  date: string; // YYYY-MM-DD (local date)
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderItemRequest {
  mealId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  centreId: string;
  diningHallId: string;
  pilgrimName: string;
  phone: string;
  date: string; // YYYY-MM-DD
  items: CreateOrderItemRequest[];
  idempotencyKey?: string;
}

export interface GetOrdersQuery {
  date?: string;
  status?: OrderStatus | 'all';
  phone?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedOrders {
  items: Order[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface MockApiConfig {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number; // 0 to 1
}
