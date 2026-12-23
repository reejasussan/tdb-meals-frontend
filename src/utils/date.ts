/**
 * Formats a Date object as YYYY-MM-DD using local calendar fields
 * (avoids UTC drift from Date.prototype.toISOString()).
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayLocalDate(): string {
  return formatLocalDate(new Date());
}

export function addDaysLocal(base: Date, days: number): string {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + days);
  return formatLocalDate(copy);
}

export function isPastLocalDate(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return false;
  }
  return isoDate < getTodayLocalDate();
}
