import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { CART_STORAGE_KEY } from '../utils/cartStorage';
import { addDaysLocal } from '../utils/date';
import { MealsListPage } from './MealsListPage';

describe('Cart and Order Form', () => {
  beforeEach(() => {
    window.localStorage.clear();
    api.resetMockDb();
    api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows ₹160 total for 2 Veg Lunch Thali (₹60) and 1 Breakfast (₹40)', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });

    await user.click(screen.getByRole('button', { name: /add veg lunch thali to cart/i }));
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    const cart = screen.getByRole('region', { name: /your cart/i });
    await user.click(within(cart).getByRole('button', { name: /increase quantity of veg lunch thali/i }));

    expect(within(cart).getByText('₹120')).toBeInTheDocument();
    expect(within(cart).getByText('₹160')).toBeInTheDocument();
    expect(within(cart).getByText(/3 coupons/i)).toBeInTheDocument();
  });

  it('updates quantity downward and removes items from the cart', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    const cart = screen.getByRole('region', { name: /your cart/i });
    await user.click(within(cart).getByRole('button', { name: /increase quantity of breakfast/i }));
    expect(within(cart).getAllByText('₹80')).toHaveLength(2);

    await user.click(within(cart).getByRole('button', { name: /decrease quantity of breakfast/i }));
    expect(within(cart).getAllByText('₹40').length).toBeGreaterThanOrEqual(1);

    await user.click(within(cart).getByRole('button', { name: /remove breakfast from cart/i }));
    expect(within(cart).getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('persists cart items and selected centre across a page refresh', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });
    await user.selectOptions(screen.getByLabelText(/pilgrim centre/i), 'centre-guruvayur');
    await screen.findByRole('heading', { name: 'Mini Tiffin' });

    await user.click(screen.getByRole('button', { name: /add veg lunch thali to cart/i }));
    await user.click(screen.getByRole('button', { name: /add another veg lunch thali/i }));
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    unmount();

    // Re-mount simulates refreshing the page
    render(<MealsListPage />);

    const centreSelect = await screen.findByLabelText(/pilgrim centre/i);
    expect(centreSelect).toHaveValue('centre-guruvayur');

    const cart = screen.getByRole('region', { name: /your cart/i });
    expect(within(cart).getByText('Veg Lunch Thali')).toBeInTheDocument();
    expect(within(cart).getByText('Breakfast')).toBeInTheDocument();
    expect(within(cart).getByText('₹160')).toBeInTheDocument();
  });

  it('falls back safely when localStorage contains corrupted JSON', async () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{broken-json');
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('shows inline validation errors next to each invalid field including past date', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    await user.type(screen.getByLabelText(/pilgrim phone|phone number/i), '12345');

    const dateInput = screen.getByLabelText(/meal date/i);
    await user.clear(dateInput);
    await user.type(dateInput, addDaysLocal(new Date(), -1));

    await user.click(screen.getByRole('button', { name: /place order/i }));

    expect(screen.getByText(/enter the pilgrim name/i)).toBeInTheDocument();
    expect(
      screen.getByText(/exactly 10 digits with no spaces, letters, or special characters/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/meal date cannot be in the past/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/pilgrim name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/pilgrim name/i)).toHaveFocus();
  });

  it('blocks invalid name and phone characters on input and enforces limits', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    const nameInput = screen.getByLabelText(/pilgrim name/i);
    const phoneInput = screen.getByLabelText(/phone number/i);
    const submitBtn = screen.getByRole('button', { name: /place order/i });

    await user.type(nameInput, 'Anand@123');
    expect(nameInput).toHaveValue('Anand');

    await user.clear(nameInput);
    await user.type(nameInput, 'R. Krishnan');
    expect(nameInput).toHaveValue('R. Krishnan');

    await user.clear(nameInput);
    await user.type(nameInput, 'Anand K Menon');
    expect(nameInput).toHaveValue('Anand KMenon');

    await user.clear(nameInput);
    await user.type(nameInput, 'A'.repeat(25));
    expect(nameInput).toHaveValue('A'.repeat(20));

    await user.clear(nameInput);
    await user.type(nameInput, 'A');

    await user.type(phoneInput, '98470 12345');
    expect(phoneInput).toHaveValue('9847012345');

    await user.clear(phoneInput);
    await user.type(phoneInput, '98470abcde!@#');
    expect(phoneInput).toHaveValue('98470');

    await user.click(submitBtn);
    expect(screen.getByText(/at least 2 letters/i)).toBeInTheDocument();
    expect(
      screen.getByText(/exactly 10 digits with no spaces, letters, or special characters/i),
    ).toBeInTheDocument();

    await user.clear(phoneInput);
    await user.type(phoneInput, '98470123456789');
    expect(phoneInput).toHaveValue('9847012345');
  });

  it('places an order for the chosen centre dining hall and shows confirmation', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });
    await user.click(screen.getByRole('button', { name: /add veg lunch thali to cart/i }));

    await user.type(screen.getByLabelText(/pilgrim name/i), 'Anand Krishnan');
    await user.type(screen.getByLabelText(/phone number/i), '9847012345');
    const hallSelect = await screen.findByLabelText(/dining hall/i);
    await screen.findByRole('option', { name: 'Sannidhanam East Dining Hall' });
    await user.selectOptions(hallSelect, 'hall-sab-2');

    await user.click(screen.getByRole('button', { name: /place order/i }));

    const confirmation = await screen.findByRole('status');
    expect(confirmation).toHaveTextContent(/tdb-/i);
    expect(confirmation).toHaveTextContent('Sannidhanam East Dining Hall');
    expect(confirmation).toHaveTextContent('₹60');
  });

  it('asks for inline confirmation before switching centres with items in cart', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));

    const centreSelect = screen.getByLabelText(/pilgrim centre/i);
    await user.selectOptions(centreSelect, 'centre-guruvayur');

    const dialog = screen.getByRole('region', { name: /confirm centre switch/i });
    expect(dialog).toBeInTheDocument();

    // Cancel keeps current centre and cart
    await user.click(within(dialog).getByRole('button', { name: /keep current centre/i }));
    expect(centreSelect).toHaveValue('centre-sabarimala');
    expect(screen.getByRole('region', { name: /your cart/i })).toHaveTextContent('Breakfast');

    // Confirm clears cart and switches centre
    await user.selectOptions(centreSelect, 'centre-guruvayur');
    const secondPrompt = screen.getByRole('region', { name: /confirm centre switch/i });
    await user.click(within(secondPrompt).getByRole('button', { name: /switch & clear cart/i }));

    expect(centreSelect).toHaveValue('centre-guruvayur');
    expect(screen.getByRole('region', { name: /your cart/i })).toHaveTextContent(/your cart is empty/i);
  });

  it('shows a retryable error when dining halls fail to load', async () => {
    const user = userEvent.setup();
    const hallsSpy = vi
      .spyOn(api, 'getDiningHalls')
      .mockRejectedValueOnce(new Error('Dining halls unavailable.'));

    render(<MealsListPage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/dining halls unavailable/i);

    hallsSpy.mockRestore();
    await user.click(within(alert).getByRole('button', { name: /retry/i }));

    expect(
      await screen.findByRole('option', { name: 'Malikappuram Annadana Mandapam' }),
    ).toBeInTheDocument();
  });
});
