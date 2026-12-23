import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getDiningHalls } from '../api';
import type { DiningHall } from '../types';
import { getTodayLocalDate, isPastLocalDate } from '../utils/date';
import { getPilgrimNameError, sanitizePilgrimNameInput } from '../utils/name';
import { isValidPhone } from '../utils/phone';
import { ErrorBanner } from './ErrorBanner';

export interface OrderFormValues {
  pilgrimName: string;
  phone: string;
  diningHallId: string;
  date: string;
}

interface OrderFormErrors {
  cart?: string;
  pilgrimName?: string;
  phone?: string;
  diningHallId?: string;
  date?: string;
}

interface OrderFormProps {
  centreId: string;
  cartIsEmpty: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmitOrder: (values: OrderFormValues, hall: DiningHall) => Promise<void>;
  onClearSubmitError: () => void;
}

export function OrderForm({
  centreId,
  cartIsEmpty,
  isSubmitting,
  submitError,
  onSubmitOrder,
  onClearSubmitError,
}: OrderFormProps) {
  const [halls, setHalls] = useState<DiningHall[]>([]);
  const [hallsLoading, setHallsLoading] = useState(false);
  const [hallsError, setHallsError] = useState<string | null>(null);
  const [hallsAttempt, setHallsAttempt] = useState(0);

  const [values, setValues] = useState<OrderFormValues>(() => ({
    pilgrimName: '',
    phone: '',
    diningHallId: '',
    date: getTodayLocalDate(),
  }));
  const [errors, setErrors] = useState<OrderFormErrors>({});

  const submitLockRef = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const hallRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!cartIsEmpty) {
      setErrors((prev) => (prev.cart ? { ...prev, cart: undefined } : prev));
    }
  }, [cartIsEmpty]);

  useEffect(() => {
    if (!centreId) {
      setHalls([]);
      setHallsError(null);
      setHallsLoading(false);
      return;
    }

    let cancelled = false;
    setHalls([]);
    setHallsLoading(true);
    setHallsError(null);

    getDiningHalls(centreId)
      .then((data) => {
        if (cancelled) return;
        setHalls(data);
        setValues((current) => {
          if (current.diningHallId && data.some((h) => h.id === current.diningHallId)) {
            return current;
          }
          return {
            ...current,
            diningHallId: data[0]?.id ?? '',
          };
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load dining halls.';
        setHallsError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setHallsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [centreId, hallsAttempt]);

  function updateField<K extends keyof OrderFormValues>(field: K, value: OrderFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      return { ...prev, [field]: undefined };
    });
    onClearSubmitError();
  }

  function validate(currentValues: OrderFormValues): OrderFormErrors {
    const nextErrors: OrderFormErrors = {};

    if (cartIsEmpty) {
      nextErrors.cart = 'Add at least one meal to your cart before placing an order.';
    }

    const nameError = getPilgrimNameError(currentValues.pilgrimName);
    if (nameError) {
      nextErrors.pilgrimName = nameError;
    }

    if (!currentValues.phone) {
      nextErrors.phone = 'Enter a 10-digit phone number.';
    } else if (!isValidPhone(currentValues.phone)) {
      nextErrors.phone = 'Enter exactly 10 digits with no spaces, letters, or special characters.';
    }

    const hallExists = halls.some((hall) => hall.id === currentValues.diningHallId);
    if (!currentValues.diningHallId || !hallExists) {
      nextErrors.diningHallId = 'Select a dining hall for this centre.';
    }

    if (!currentValues.date) {
      nextErrors.date = 'Choose a meal date.';
    } else if (isPastLocalDate(currentValues.date)) {
      nextErrors.date = 'Meal date cannot be in the past.';
    }

    return nextErrors;
  }

  function focusFirstInvalidField(nextErrors: OrderFormErrors) {
    if (nextErrors.pilgrimName) {
      nameRef.current?.focus();
    } else if (nextErrors.phone) {
      phoneRef.current?.focus();
    } else if (nextErrors.diningHallId) {
      hallRef.current?.focus();
    } else if (nextErrors.date) {
      dateRef.current?.focus();
    }
  }

  async function submitCurrentValues() {
    if (submitLockRef.current || isSubmitting) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalidField(nextErrors);
      return;
    }

    const selectedHall = halls.find((hall) => hall.id === values.diningHallId);
    if (!selectedHall) return;

    submitLockRef.current = true;
    try {
      await onSubmitOrder(
        {
          ...values,
          pilgrimName: values.pilgrimName.trim(),
        },
        selectedHall,
      );
    } finally {
      submitLockRef.current = false;
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCurrentValues();
  }

  const today = getTodayLocalDate();

  return (
    <section aria-labelledby="order-form-heading" className="tdb-card p-4 sm:p-5">
      <h3
        id="order-form-heading"
        className="border-b border-border-subtle pb-3 text-base font-bold text-primary-dark"
      >
        Order Details
      </h3>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {errors.cart && (
          <p
            role="alert"
            className="rounded-lg border border-status-cancelled-border bg-status-cancelled-bg px-3 py-2 text-xs font-medium text-status-cancelled-text"
          >
            {errors.cart}
          </p>
        )}

        <div className="space-y-1">
          <label htmlFor="pilgrim-name" className="block text-sm font-semibold text-primary-dark">
            Pilgrim name
          </label>
          <input
            ref={nameRef}
            id="pilgrim-name"
            type="text"
            autoComplete="name"
            value={values.pilgrimName}
            onChange={(event) => {
              const sanitized = sanitizePilgrimNameInput(event.target.value);
              updateField('pilgrimName', sanitized);
            }}
            disabled={isSubmitting}
            aria-invalid={errors.pilgrimName ? true : undefined}
            aria-describedby={errors.pilgrimName ? 'pilgrim-name-error' : 'pilgrim-name-hint'}
            placeholder="e.g. Anand Krishnan"
            className={`tdb-input ${errors.pilgrimName ? 'border-status-cancelled-text' : ''}`}
          />
          {!errors.pilgrimName && (
            <p id="pilgrim-name-hint" className="text-xs text-text-muted">
              Letters, periods (.), and at most one space (up to 20 letters).
            </p>
          )}
          {errors.pilgrimName && (
            <p
              id="pilgrim-name-error"
              role="alert"
              className="text-xs font-medium text-status-cancelled-text"
            >
              {errors.pilgrimName}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="pilgrim-phone" className="block text-sm font-semibold text-primary-dark">
            Phone number
          </label>
          <input
            ref={phoneRef}
            id="pilgrim-phone"
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            value={values.phone}
            onChange={(event) => {
              const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 10);
              updateField('phone', digitsOnly);
            }}
            disabled={isSubmitting}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'pilgrim-phone-error' : 'pilgrim-phone-hint'}
            placeholder="e.g. 9847012345"
            className={`tdb-input ${errors.phone ? 'border-status-cancelled-text' : ''}`}
          />
          {!errors.phone && (
            <p id="pilgrim-phone-hint" className="text-xs text-text-muted">
              10 digits only (no spaces, letters, or special characters).
            </p>
          )}
          {errors.phone && (
            <p
              id="pilgrim-phone-error"
              role="alert"
              className="text-xs font-medium text-status-cancelled-text"
            >
              {errors.phone}
            </p>
          )}
        </div>

        <div className="space-y-1">
          {hallsError ? (
            <>
              <p className="block text-sm font-semibold text-primary-dark">Dining hall</p>
              <ErrorBanner
                message={hallsError}
                onRetry={() => setHallsAttempt((count) => count + 1)}
              />
            </>
          ) : (
            <>
              <label htmlFor="dining-hall" className="block text-sm font-semibold text-primary-dark">
                Dining hall
              </label>
              <select
                ref={hallRef}
                id="dining-hall"
                value={values.diningHallId}
                onChange={(event) => updateField('diningHallId', event.target.value)}
                disabled={isSubmitting || !centreId || hallsLoading || halls.length === 0}
                aria-invalid={errors.diningHallId ? true : undefined}
                aria-describedby={errors.diningHallId ? 'dining-hall-error' : undefined}
                className={`tdb-input ${errors.diningHallId ? 'border-status-cancelled-text' : ''}`}
              >
                {hallsLoading && <option value="">Loading dining halls...</option>}
                {!hallsLoading && halls.length === 0 && (
                  <option value="">No dining halls available</option>
                )}
                {halls.map((hall) => (
                  <option key={hall.id} value={hall.id}>
                    {hall.name}
                  </option>
                ))}
              </select>
            </>
          )}
          {errors.diningHallId && (
            <p
              id="dining-hall-error"
              role="alert"
              className="text-xs font-medium text-status-cancelled-text"
            >
              {errors.diningHallId}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="meal-date" className="block text-sm font-semibold text-primary-dark">
            Meal date
          </label>
          <input
            ref={dateRef}
            id="meal-date"
            type="date"
            min={today}
            value={values.date}
            onChange={(event) => updateField('date', event.target.value)}
            disabled={isSubmitting}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={errors.date ? 'meal-date-error' : undefined}
            className={`tdb-input ${errors.date ? 'border-status-cancelled-text' : ''}`}
          />
          {errors.date && (
            <p
              id="meal-date-error"
              role="alert"
              className="text-xs font-medium text-status-cancelled-text"
            >
              {errors.date}
            </p>
          )}
        </div>

        {submitError && (
          <ErrorBanner
            message={`${submitError} Your cart and details are saved.`}
            onRetry={() => {
              void submitCurrentValues();
            }}
            retryLabel="Retry order"
          />
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="tdb-btn-primary min-h-11 w-full py-2.5"
        >
          {isSubmitting ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </section>
  );
}
