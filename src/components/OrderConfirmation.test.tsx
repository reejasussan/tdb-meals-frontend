import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import type { Order } from '../types';
import { CART_STORAGE_KEY } from '../utils/cartStorage';
import { MealsListPage } from './MealsListPage';

describe('Order Confirmation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    api.resetMockDb();
    api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function fillValidOrder(user: ReturnType<typeof userEvent.setup>) {
    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });
    await user.click(screen.getByRole('button', { name: /add veg lunch thali to cart/i }));
    await user.click(screen.getByRole('button', { name: /add another veg lunch thali/i }));
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    await user.type(screen.getByLabelText(/pilgrim name/i), 'Meera Nair');
    await user.type(screen.getByLabelText(/phone number/i), '9847099887');
    await screen.findByRole('option', { name: 'Malikappuram Annadana Mandapam' });
  }

  it('shows order number, dining hall, and total and empties the cart on success', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await fillValidOrder(user);
    await user.click(screen.getByRole('button', { name: /place order/i }));

    const confirmation = await screen.findByRole('status');
    expect(confirmation).toHaveTextContent(/TDB-\d+/);
    expect(confirmation).toHaveTextContent('Malikappuram Annadana Mandapam');
    expect(confirmation).toHaveTextContent('₹160');
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBeNull();

    await user.click(screen.getByRole('button', { name: /place another order/i }));
    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('creates only one order when Place order is double-clicked rapidly', async () => {
    const user = userEvent.setup();
    const realCreateOrder = api.createOrder;
    let orderStarted = false;
    let releaseOrder: () => void = () => {};
    let createdOrder: Order | null = null;

    const createSpy = vi.spyOn(api, 'createOrder').mockImplementation(async (request) => {
      createdOrder = await realCreateOrder(request);
      await new Promise<void>((resolve) => {
        releaseOrder = resolve;
        orderStarted = true;
      });
      return createdOrder;
    });

    render(<MealsListPage />);
    await fillValidOrder(user);

    const submitButton = screen.getByRole('button', { name: /place order/i });
    // Fire two rapid synchronous clicks before React re-renders the disabled state
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    await vi.waitFor(() => {
      expect(orderStarted).toBe(true);
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(submitButton).toBeDisabled();

    releaseOrder();

    const confirmation = await screen.findByRole('status');
    expect(confirmation).toHaveTextContent(/TDB-\d+/);
    expect(confirmation).toHaveTextContent('₹160');

    const orders = await api.getOrders({ phone: '9847099887' });
    expect(orders.total).toBe(1);
  });

  it('keeps cart and form values intact on failure and succeeds on retry', async () => {
    const user = userEvent.setup();
    const createSpy = vi
      .spyOn(api, 'createOrder')
      .mockRejectedValueOnce(new Error('Service temporarily unavailable.'));

    render(<MealsListPage />);
    await fillValidOrder(user);

    await user.click(screen.getByRole('button', { name: /place order/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/service temporarily unavailable/i);
    expect(alert).toHaveTextContent(/cart and details are saved/i);

    // Cart and form values must remain untouched
    const cart = screen.getByRole('region', { name: /your cart/i });
    expect(within(cart).getByText('₹160')).toBeInTheDocument();
    expect(screen.getByLabelText(/pilgrim name/i)).toHaveValue('Meera Nair');
    expect(screen.getByLabelText(/phone number/i)).toHaveValue('9847099887');

    // Retry succeeds via the real API
    createSpy.mockRestore();
    await user.click(within(alert).getByRole('button', { name: /retry order/i }));

    const confirmation = await screen.findByRole('status');
    expect(confirmation).toHaveTextContent(/TDB-\d+/);
    expect(confirmation).toHaveTextContent('₹160');

    const orders = await api.getOrders({ phone: '9847099887' });
    expect(orders.total).toBe(1);
  });
});
