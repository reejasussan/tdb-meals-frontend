import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { OrdersListPage } from './OrdersListPage';

function LocationProbe() {
  const location = useLocation();
  return <output aria-label="Current URL">{`${location.pathname}${location.search}`}</output>;
}

function renderOrders(initialEntry = '/orders') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <OrdersListPage />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('OrdersListPage', () => {
  beforeEach(() => {
    api.resetMockDb();
    api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists orders with date, pilgrim name, meal types, total, and status', async () => {
    renderOrders();

    expect(await screen.findByText(/showing 10 of 52 orders \(page 1 of 6\)/i)).toBeInTheDocument();
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(10);
    expect(listItems[0]).toHaveTextContent(/TDB-\d+/);
    expect(listItems[0]).toHaveTextContent(/₹\d+/);
  });

  it('filters by status and resets pagination to page 1', async () => {
    const user = userEvent.setup();
    renderOrders('/orders?page=2');

    await screen.findByText(/showing 10 of 52 orders \(page 2 of 6\)/i);

    await user.selectOptions(screen.getByLabelText(/status/i), 'cancelled');

    expect(await screen.findByText(/showing \d+ of \d+ orders? \(page 1 of/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/current url/i)).toHaveTextContent('/orders?status=cancelled');
    expect(screen.getByLabelText(/current url/i)).not.toHaveTextContent('page=');

    const listItems = screen.getAllByRole('listitem');
    expect(listItems.length).toBeGreaterThan(0);
    for (const item of listItems) {
      expect(within(item).getByText('Cancelled')).toBeInTheDocument();
    }
  });

  it('preserves filters and current page across a page refresh', async () => {
    const user = userEvent.setup();
    const { unmount } = renderOrders();

    await screen.findByText(/showing 10 of 52 orders \(page 1 of 6\)/i);
    await user.selectOptions(screen.getByLabelText(/status/i), 'confirmed');
    await screen.findByText(/showing 10 of 27 orders \(page 1 of 3\)/i);
    await user.click(screen.getByRole('button', { name: /next/i }));

    await screen.findByText(/showing 10 of 27 orders \(page 2 of 3\)/i);
    const savedUrl = screen.getByLabelText(/current url/i).textContent ?? '/orders';
    expect(savedUrl).toContain('status=confirmed');
    expect(savedUrl).toContain('page=2');

    unmount();

    // Remount with the exact same URL simulates refreshing the browser
    renderOrders(savedUrl);

    expect(await screen.findByText(/showing 10 of 27 orders \(page 2 of 3\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toHaveValue('confirmed');
  });

  it('searches orders by phone number', async () => {
    const user = userEvent.setup();
    renderOrders();

    await screen.findByText(/showing 10 of 52 orders \(page 1 of 6\)/i);
    await user.type(screen.getByLabelText(/search by phone/i), '9847011223');

    await vi.waitFor(() => {
      const items = screen.getAllByRole('listitem');
      expect(items.length).toBeGreaterThanOrEqual(2);
      for (const item of items) {
        expect(item).toHaveTextContent('9847011223');
      }
    });
  });

  it('confirms before cancelling and updates status to cancelled without reloading', async () => {
    const user = userEvent.setup();
    renderOrders('/orders?status=confirmed');

    await screen.findByText(/showing 10 of 27 orders \(page 1 of 3\)/i);
    const cancelButtons = screen.getAllByRole('button', { name: /cancel order/i });
    const firstCancelButton = cancelButtons[0];
    expect(firstCancelButton).toBeDefined();
    if (!firstCancelButton) return;

    const firstOrderRow = firstCancelButton.closest('li');
    expect(firstOrderRow).not.toBeNull();
    if (!firstOrderRow) return;

    // Opening dialog and dismissing keeps the order confirmed
    await user.click(firstCancelButton);
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /keep order/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(firstCancelButton).toHaveFocus();
    expect(within(firstOrderRow).getByText('Confirmed')).toBeInTheDocument();

    // Pressing Escape also cancels the dialog cleanly
    await user.click(firstCancelButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(firstOrderRow).getByText('Confirmed')).toBeInTheDocument();

    // Confirming cancels the order in place
    await user.click(firstCancelButton);
    const confirmDialog = screen.getByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: /confirm cancel/i }));

    expect(await screen.findByText(/order TDB-\d+ has been cancelled/i)).toBeInTheDocument();
    expect(within(firstOrderRow).getByText('Cancelled')).toBeInTheDocument();
    expect(within(firstOrderRow).queryByRole('button', { name: /cancel order/i })).not.toBeInTheDocument();
  });

  it('shows an error alert and preserves status when cancelling fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'cancelOrder').mockRejectedValueOnce(new Error('Could not cancel right now.'));

    renderOrders('/orders?status=confirmed');
    await screen.findByText(/showing 10 of 27 orders \(page 1 of 3\)/i);

    const firstCancelButton = screen.getAllByRole('button', { name: /cancel order/i })[0];
    expect(firstCancelButton).toBeDefined();
    if (!firstCancelButton) return;
    const firstOrderRow = firstCancelButton.closest('li');
    expect(firstOrderRow).not.toBeNull();
    if (!firstOrderRow) return;

    await user.click(firstCancelButton);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /confirm cancel/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not cancel right now/i);
    expect(within(firstOrderRow).getByText('Confirmed')).toBeInTheDocument();
  });

  it('shows a retryable error when loading orders fails', async () => {
    const user = userEvent.setup();
    api.configureMockApi({ failureRate: 1 });

    renderOrders();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to reach/i);

    api.configureMockApi({ failureRate: 0 });
    await user.click(within(alert).getByRole('button', { name: /retry/i }));

    expect(await screen.findByText(/showing 10 of 52 orders/i)).toBeInTheDocument();
  });
});
