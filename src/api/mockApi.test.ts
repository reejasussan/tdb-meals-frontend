import { beforeEach, describe, expect, it } from 'vitest';
import {
  cancelOrder,
  configureMockApi,
  createOrder,
  getCentres,
  getDiningHalls,
  getMeals,
  getOrders,
  resetMockDb,
} from './index';
import { SEED_ORDER_COUNT } from './seed';
import { addDaysLocal, getTodayLocalDate } from '../utils/date';

describe('mockApi', () => {
  beforeEach(() => {
    resetMockDb();
    configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  it('seeds at least 2 centres with 8-10 meals and at least 2 dining halls each', async () => {
    const centres = await getCentres();
    expect(centres.length).toBeGreaterThanOrEqual(2);

    for (const centre of centres) {
      const meals = await getMeals(centre.id);
      const halls = await getDiningHalls(centre.id);
      expect(meals.length).toBeGreaterThanOrEqual(8);
      expect(meals.length).toBeLessThanOrEqual(10);
      expect(halls.length).toBeGreaterThanOrEqual(2);

      expect(meals.some((m) => m.name === 'Veg Lunch Thali' && m.price === 60 && m.active)).toBe(true);
      expect(meals.some((m) => m.name === 'Breakfast' && m.price === 40 && m.active)).toBe(true);
      expect(meals.some((m) => !m.active)).toBe(true);
    }

    const orders = await getOrders({ pageSize: 100 });
    expect(orders.total).toBe(SEED_ORDER_COUNT);
  });

  it('rejects requests when failureRate is 1', async () => {
    configureMockApi({ failureRate: 1 });
    await expect(getCentres()).rejects.toThrow(/unable to reach/i);
  });

  it('creates an order with authoritative pricing and respects idempotencyKey', async () => {
    const request = {
      centreId: 'centre-sabarimala',
      diningHallId: 'hall-sab-1',
      pilgrimName: 'Arjun Menon',
      phone: '9847055566',
      date: getTodayLocalDate(),
      items: [
        { mealId: 'meal-sab-2', quantity: 2 }, // Veg Lunch Thali ₹60 × 2 = ₹120
        { mealId: 'meal-sab-1', quantity: 1 }, // Breakfast ₹40 × 1 = ₹40
      ],
      idempotencyKey: 'idem-test-1',
    };

    const first = await createOrder(request);
    const second = await createOrder(request);

    expect(first.total).toBe(160);
    expect(first.phone).toBe('9847055566');
    expect(second.id).toBe(first.id);
    expect(second.orderNumber).toBe(first.orderNumber);

    const list = await getOrders({ phone: '9847055566' });
    expect(list.total).toBe(1);
  });

  it('rejects inactive meals, past dates, and invalid name/phone in createOrder', async () => {
    await expect(
      createOrder({
        centreId: 'centre-sabarimala',
        diningHallId: 'hall-sab-1',
        pilgrimName: 'Test Pilgrim',
        phone: '9847012345',
        date: getTodayLocalDate(),
        items: [{ mealId: 'meal-sab-8', quantity: 1 }],
      }),
    ).rejects.toThrow(/unavailable/i);

    await expect(
      createOrder({
        centreId: 'centre-sabarimala',
        diningHallId: 'hall-sab-1',
        pilgrimName: 'Test Pilgrim',
        phone: '9847012345',
        date: addDaysLocal(new Date(), -1),
        items: [{ mealId: 'meal-sab-1', quantity: 1 }],
      }),
    ).rejects.toThrow(/today or a future date/i);

    await expect(
      createOrder({
        centreId: 'centre-sabarimala',
        diningHallId: 'hall-sab-1',
        pilgrimName: 'Anand K Menon',
        phone: '9847012345',
        date: getTodayLocalDate(),
        items: [{ mealId: 'meal-sab-1', quantity: 1 }],
      }),
    ).rejects.toThrow(/at most one space/i);

    await expect(
      createOrder({
        centreId: 'centre-sabarimala',
        diningHallId: 'hall-sab-1',
        pilgrimName: 'Test Pilgrim',
        phone: '+91 9847055566',
        date: getTodayLocalDate(),
        items: [{ mealId: 'meal-sab-1', quantity: 1 }],
      }),
    ).rejects.toThrow(/exactly 10 digits/i);
  });

  it('filters orders by status, phone, and date with pagination', async () => {
    const confirmed = await getOrders({ status: 'confirmed', page: 1, pageSize: 5 });
    expect(confirmed.items.length).toBeLessThanOrEqual(5);
    expect(confirmed.items.every((o) => o.status === 'confirmed')).toBe(true);

    const phoneFiltered = await getOrders({ phone: '9847011223', pageSize: 20 });
    expect(phoneFiltered.total).toBeGreaterThanOrEqual(2);
    expect(phoneFiltered.items.every((o) => o.phone.includes('9847011223'))).toBe(true);

    const today = getTodayLocalDate();
    const todayOrders = await getOrders({ date: today, pageSize: 50 });
    expect(todayOrders.items.every((o) => o.date === today)).toBe(true);
  });

  it('cancels a confirmed order and rejects cancelling it twice', async () => {
    const confirmedList = await getOrders({ status: 'confirmed', page: 1, pageSize: 1 });
    const target = confirmedList.items[0];
    expect(target).toBeDefined();
    if (!target) return;

    const cancelled = await cancelOrder(target.id);
    expect(cancelled.status).toBe('cancelled');

    await expect(cancelOrder(target.id)).rejects.toThrow(/already cancelled/i);
  });
});
