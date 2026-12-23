export const MAX_NAME_LETTERS = 20;
export const MIN_NAME_LETTERS = 2;

/**
 * Validates pilgrim name against the rules:
 * - Only ASCII alphabets (A-Z, a-z), periods (.), and spaces allowed
 * - No digits or other special characters
 * - At most one space
 * - Between 2 and 20 alphabetic characters
 *
 * Returns an inline error message when invalid, or null when valid.
 */
export function getPilgrimNameError(input: string): string | null {
  if (input.trim().length === 0) {
    return 'Enter the pilgrim name.';
  }

  if (!/^[A-Za-z. ]+$/.test(input)) {
    return 'Name can only contain letters, periods (.), and at most one space.';
  }

  const spaceCount = (input.match(/ /g) ?? []).length;
  if (spaceCount > 1) {
    return 'Name can contain at most one space.';
  }

  const letterCount = (input.match(/[A-Za-z]/g) ?? []).length;
  if (letterCount < MIN_NAME_LETTERS) {
    return `Name must contain at least ${MIN_NAME_LETTERS} letters.`;
  }

  if (letterCount > MAX_NAME_LETTERS) {
    return `Name must not exceed ${MAX_NAME_LETTERS} letters.`;
  }

  return null;
}
