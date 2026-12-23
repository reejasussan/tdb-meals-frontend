/**
 * Extracts digits and strips a leading country code '91' when a 12-digit
 * Indian mobile number is entered. Used for flexible phone-number search.
 */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

/**
 * Strict phone validation: exactly 10 digits with no letters,
 * special characters, or spaces allowed.
 */
export function isValidPhone(input: string): boolean {
  return /^\d{10}$/.test(input);
}

/**
 * @deprecated Use isValidPhone directly. Kept for backwards compatibility.
 */
export function isValidIndianPhone(input: string): boolean {
  return isValidPhone(input);
}
