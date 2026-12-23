import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { App } from '../App';

describe('Accessibility and Keyboard-Only Flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    api.resetMockDb();
    api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('completes the entire ordering flow using the keyboard alone', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    // Wait for meals and dining halls to load
    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });
    await screen.findByRole('option', { name: 'Malikappuram Annadana Mandapam' });

    // First Tab lands on the Skip to main content link
    await user.tab();
    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveFocus();

    // Navigate forward via Tab to Search meals
    const searchInput = screen.getByLabelText(/search meals/i);
    while (document.activeElement !== searchInput) {
      await user.tab();
      if (document.activeElement === document.body) break;
    }
    expect(searchInput).toHaveFocus();

    // Filter to Veg Lunch Thali using keyboard
    await user.keyboard('lun');
    expect(screen.getByRole('heading', { name: 'Veg Lunch Thali' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Breakfast' })).not.toBeInTheDocument();

    // Tab to "Add Veg Lunch Thali to cart" and press Enter
    const addBtn = screen.getByRole('button', { name: /add veg lunch thali to cart/i });
    while (document.activeElement !== addBtn) {
      await user.tab();
      if (document.activeElement === document.body) break;
    }
    expect(addBtn).toHaveFocus();
    await user.keyboard('{Enter}');

    // Tab to "Increase quantity" in cart and press Enter
    const increaseBtn = screen.getByRole('button', {
      name: /increase quantity of veg lunch thali/i,
    });
    while (document.activeElement !== increaseBtn) {
      await user.tab();
      if (document.activeElement === document.body) break;
    }
    expect(increaseBtn).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('region', { name: /your cart/i })).toHaveTextContent('₹120');

    // Tab to Pilgrim name and fill with keyboard
    const nameInput = screen.getByLabelText(/pilgrim name/i);
    while (document.activeElement !== nameInput) {
      await user.tab();
      if (document.activeElement === document.body) break;
    }
    expect(nameInput).toHaveFocus();
    await user.keyboard('Lakshmi Iyer');

    // Tab to Phone number and fill with keyboard
    await user.tab();
    const phoneInput = screen.getByLabelText(/phone number/i);
    expect(phoneInput).toHaveFocus();
    await user.keyboard('9847054321');

    // Tab through Dining hall and Meal date to Place order
    const placeOrderBtn = screen.getByRole('button', { name: /place order/i });
    while (document.activeElement !== placeOrderBtn) {
      await user.tab();
      if (document.activeElement === document.body) break;
    }
    expect(placeOrderBtn).toHaveFocus();
    await user.keyboard('{Enter}');

    // Confirmation appears and heading receives keyboard focus
    const confirmationHeading = await screen.findByRole('heading', {
      name: /meal coupon order placed/i,
    });
    expect(confirmationHeading).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent(/TDB-\d+/);
    expect(screen.getByRole('status')).toHaveTextContent('₹120');
  });

  it('links inline validation errors with aria-describedby and aria-invalid', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.click(screen.getByRole('button', { name: /add breakfast to cart/i }));
    await user.click(screen.getByRole('button', { name: /place order/i }));

    const nameInput = screen.getByLabelText(/pilgrim name/i);
    const phoneInput = screen.getByLabelText(/phone number/i);

    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAttribute('aria-describedby', 'pilgrim-name-error');
    expect(document.getElementById('pilgrim-name-error')).toHaveAttribute('role', 'alert');

    expect(phoneInput).toHaveAttribute('aria-invalid', 'true');
    expect(phoneInput).toHaveAttribute('aria-describedby', 'pilgrim-phone-error');
    expect(document.getElementById('pilgrim-phone-error')).toHaveAttribute('role', 'alert');
  });

  it('traps Tab focus inside ConfirmDialog and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/orders?status=confirmed']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText(/showing 10 of 27 orders/i);
    const triggerButton = screen.getAllByRole('button', { name: /cancel order/i })[0];
    expect(triggerButton).toBeDefined();
    if (!triggerButton) return;

    await user.click(triggerButton);
    const dialog = screen.getByRole('dialog');
    const keepButton = within(dialog).getByRole('button', { name: /keep order/i });
    const confirmButton = within(dialog).getByRole('button', { name: /confirm cancel/i });

    expect(keepButton).toHaveFocus();
    await user.tab();
    expect(confirmButton).toHaveFocus();
    // Tab wraps back to first button inside dialog
    await user.tab();
    expect(keepButton).toHaveFocus();
    // Shift+Tab wraps back to last button inside dialog
    await user.tab({ shift: true });
    expect(confirmButton).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(triggerButton).toHaveFocus();
  });
});
