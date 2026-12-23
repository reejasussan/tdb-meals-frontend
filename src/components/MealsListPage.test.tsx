import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { MealsListPage } from './MealsListPage';

describe('MealsListPage', () => {
  beforeEach(() => {
    api.resetMockDb();
    api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads centres and displays vegetarian meal types with INR prices', async () => {
    render(<MealsListPage />);

    expect(screen.getByText(/loading centres/i)).toBeInTheDocument();

    const centreSelect = await screen.findByLabelText(/pilgrim centre/i);
    expect(centreSelect).toHaveValue('centre-sabarimala');

    expect(await screen.findByRole('heading', { name: 'Veg Lunch Thali' })).toBeInTheDocument();
    expect(screen.getByText('₹60')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Breakfast' })).toBeInTheDocument();
    expect(screen.getByText('₹40')).toBeInTheDocument();
  });

  it('filters meal types when typing "lun" and hides non-matching meals', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Veg Lunch Thali' });

    const searchInput = screen.getByLabelText(/search meals/i);
    await user.type(searchInput, 'lun');

    expect(screen.getByRole('heading', { name: 'Veg Lunch Thali' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Breakfast' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Masala Dosa' })).not.toBeInTheDocument();
  });

  it('marks inactive meals as unavailable and not offered for ordering', async () => {
    render(<MealsListPage />);

    const inactiveHeading = await screen.findByRole('heading', {
      name: 'Festival Special Sadhya',
    });
    const card = inactiveHeading.closest('li');
    expect(card).not.toBeNull();
    if (!card) return;

    expect(within(card).getByText('Unavailable')).toBeInTheDocument();
    expect(within(card).getByText(/not offered for ordering/i)).toBeInTheDocument();
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a no-match state and clears the search query', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Breakfast' });
    await user.type(screen.getByLabelText(/search meals/i), 'zzzz-no-meal');

    expect(screen.getByText(/no meals match/i)).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/search meals/i);
    await user.click(screen.getByRole('button', { name: /clear search/i }));
    expect(searchInput).toHaveFocus();
    expect(await screen.findByRole('heading', { name: 'Breakfast' })).toBeInTheDocument();
  });

  it('loads the selected centre meals and clears search on centre switch', async () => {
    const user = userEvent.setup();
    render(<MealsListPage />);

    await screen.findByRole('heading', { name: 'Masala Dosa' });
    const searchInput = screen.getByLabelText(/search meals/i);
    await user.type(searchInput, 'dosa');

    const centreSelect = screen.getByLabelText(/pilgrim centre/i);
    await user.selectOptions(centreSelect, 'centre-guruvayur');

    expect(searchInput).toHaveValue('');
    expect(await screen.findByRole('heading', { name: 'Mini Tiffin' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Masala Dosa' })).not.toBeInTheDocument();
  });

  it('shows an error alert when loading meals fails and retries successfully', async () => {
    const user = userEvent.setup();
    api.configureMockApi({ failureRate: 1 });

    // Let centres and dining halls load normally while meals fail on the first attempt
    vi.spyOn(api, 'getCentres').mockResolvedValueOnce([
      {
        id: 'centre-sabarimala',
        name: 'Sabarimala Sannidhanam Pilgrim Centre',
        location: 'Pathanamthitta, Kerala',
      },
    ]);
    vi.spyOn(api, 'getDiningHalls').mockResolvedValueOnce([
      {
        id: 'hall-sab-1',
        centreId: 'centre-sabarimala',
        name: 'Malikappuram Annadana Mandapam',
        capacity: 450,
      },
    ]);

    render(<MealsListPage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to reach/i);

    api.configureMockApi({ failureRate: 0 });
    await user.click(within(alert).getByRole('button', { name: /retry/i }));

    expect(await screen.findByRole('heading', { name: 'Veg Lunch Thali' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows an error alert when loading centres fails and retries successfully', async () => {
    const user = userEvent.setup();
    api.configureMockApi({ failureRate: 1 });

    render(<MealsListPage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to reach/i);

    api.configureMockApi({ failureRate: 0 });
    await user.click(within(alert).getByRole('button', { name: /retry/i }));

    expect(await screen.findByRole('heading', { name: 'Breakfast' })).toBeInTheDocument();
  });
});
