/**
 * Extracts digits and strips a leading country code '91' when a 12-digit
 * Indian mobile number is entered.
 */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidIndianPhone(input: string): boolean {
  const normalized = normalizePhone(input);
  return /^[6-9]\d{9}$/.test(normalized);
}
