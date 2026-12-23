import { useEffect, useMemo, useRef, useState } from 'react';
import { getCentres, getMeals } from '../api';
import type { Centre, Meal } from '../types';
import { formatINR } from '../utils/currency';
import { ErrorBanner } from './ErrorBanner';

export function MealsListPage() {
  const [centres, setCentres] = useState<Centre[]>([]);
  const [selectedCentreId, setSelectedCentreId] = useState<string>('');
  const [centresLoading, setCentresLoading] = useState(true);
  const [centresError, setCentresError] = useState<string | null>(null);
  const [centresAttempt, setCentresAttempt] = useState(0);

  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [mealsError, setMealsError] = useState<string | null>(null);
  const [mealsAttempt, setMealsAttempt] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    setCentresLoading(true);
    setCentresError(null);

    getCentres()
      .then((data) => {
        if (cancelled) return;
        setCentres(data);
        setSelectedCentreId((current) => {
          if (current && data.some((c) => c.id === current)) {
            return current;
          }
          return data[0]?.id ?? '';
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load pilgrim centres.';
        setCentresError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setCentresLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [centresAttempt]);

  useEffect(() => {
    if (!selectedCentreId) {
      setMeals([]);
      setMealsError(null);
      setMealsLoading(false);
      return;
    }

    let cancelled = false;
    setMeals([]);
    setMealsLoading(true);
    setMealsError(null);

    getMeals(selectedCentreId)
      .then((data) => {
        if (cancelled) return;
        setMeals(data);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load meal types.';
        setMealsError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setMealsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCentreId, mealsAttempt]);

  const selectedCentre = useMemo(
    () => centres.find((centre) => centre.id === selectedCentreId) ?? null,
    [centres, selectedCentreId],
  );

  const filteredMeals = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const matching = normalized
      ? meals.filter((meal) => meal.name.toLowerCase().includes(normalized))
      : meals;

    return [...matching].sort((a, b) => Number(b.active) - Number(a.active));
  }, [meals, searchQuery]);

  function handleCentreChange(nextCentreId: string) {
    setSelectedCentreId(nextCentreId);
    setSearchQuery('');
  }

  function handleClearSearch() {
    setSearchQuery('');
    searchInputRef.current?.focus();
  }

  return (
    <section aria-labelledby="meals-heading" className="space-y-6">
      <div className="space-y-1">
        <h2 id="meals-heading" className="text-xl font-bold text-stone-900 sm:text-2xl">
          Vegetarian Meal Coupons
        </h2>
        <p className="text-sm text-stone-700">
          Choose a pilgrim centre to browse available vegetarian meal types and prices.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:grid-cols-2 sm:p-5">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="centre-select" className="block text-sm font-semibold text-stone-900">
            Pilgrim centre
          </label>
          <select
            id="centre-select"
            value={selectedCentreId}
            onChange={(event) => handleCentreChange(event.target.value)}
            disabled={centresLoading || centres.length === 0}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-600"
          >
            {centresLoading && <option value="">Loading centres...</option>}
            {!centresLoading && centres.length === 0 && (
              <option value="">No centres available</option>
            )}
            {centres.map((centre) => (
              <option key={centre.id} value={centre.id}>
                {centre.name}
              </option>
            ))}
          </select>
          {selectedCentre && (
            <p className="text-xs text-stone-600">{selectedCentre.location}</p>
          )}
        </div>

        <div className="min-w-0 space-y-1.5">
          <label htmlFor="meal-search" className="block text-sm font-semibold text-stone-900">
            Search meals
          </label>
          <div className="flex gap-2">
            <input
              ref={searchInputRef}
              id="meal-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="e.g. Lunch, Breakfast, Dosa"
              disabled={!selectedCentreId || mealsLoading}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-600"
            />
            {searchQuery !== '' && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-800 hover:bg-stone-100"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {centresError && (
        <ErrorBanner
          message={centresError}
          onRetry={() => setCentresAttempt((count) => count + 1)}
        />
      )}

      {!centresLoading && !centresError && centres.length === 0 && (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-700">
          No pilgrim centres are currently listed.
        </div>
      )}

      {!centresError && selectedCentreId && mealsLoading && (
        <div role="status" aria-live="polite" className="space-y-3">
          <p className="text-sm font-medium text-stone-700">Loading meals...</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                aria-hidden="true"
                className="h-28 animate-pulse rounded-xl border border-stone-200 bg-stone-100"
              />
            ))}
          </div>
        </div>
      )}

      {!centresError && !mealsLoading && mealsError && (
        <ErrorBanner
          message={mealsError}
          onRetry={() => setMealsAttempt((count) => count + 1)}
        />
      )}

      {!centresError && !mealsLoading && !mealsError && selectedCentreId && (
        <div className="space-y-3">
          <p aria-live="polite" className="text-sm text-stone-700">
            {filteredMeals.length === 0
              ? searchQuery.trim()
                ? `No meals match "${searchQuery.trim()}".`
                : 'No meals are available at this centre.'
              : `Showing ${filteredMeals.length} ${filteredMeals.length === 1 ? 'meal' : 'meals'}${
                  selectedCentre ? ` at ${selectedCentre.name}` : ''
                }.`}
          </p>

          {filteredMeals.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-6 text-center">
              <p className="text-sm text-stone-700">
                {searchQuery.trim()
                  ? 'Try a different keyword or clear the search filter.'
                  : 'Please check back later or choose another pilgrim centre.'}
              </p>
              {searchQuery !== '' && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-100"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredMeals.map((meal) => (
                <li
                  key={meal.id}
                  className={`flex min-w-0 flex-col justify-between gap-3 rounded-xl border p-4 ${
                    meal.active
                      ? 'border-stone-200 bg-white shadow-xs'
                      : 'border-stone-200 bg-stone-100'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3
                        className={`min-w-0 text-base font-semibold break-words ${
                          meal.active ? 'text-stone-900' : 'text-stone-700'
                        }`}
                      >
                        {meal.name}
                      </h3>
                      <span
                        className={`shrink-0 text-base font-bold ${
                          meal.active ? 'text-orange-800' : 'text-stone-700'
                        }`}
                      >
                        {formatINR(meal.price)}
                      </span>
                    </div>
                    <p className="text-sm text-stone-700 break-words">{meal.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3">
                    {meal.active ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                        Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                        Unavailable
                      </span>
                    )}
                    {!meal.active && (
                      <span className="text-xs font-medium text-stone-700">
                        Not offered for ordering
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
