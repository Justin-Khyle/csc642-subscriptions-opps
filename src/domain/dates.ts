// Calendar dates are plain "YYYY-MM-DD" strings and all arithmetic happens in UTC.
// A renewal date is a day on a calendar, not a moment in time, so time zones and
// daylight saving must never shift it.

const DAY_MS = 86_400_000;

const toUtc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The viewer's own calendar day. */
export function todayIso(now = new Date()): string {
  return fromUtc(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export const addDays = (iso: string, n: number) => fromUtc(toUtc(iso) + n * DAY_MS);
export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
export const dayOfMonth = (iso: string) => Number(iso.slice(8, 10));
export const daysInMonth = (year: number, month1: number) => new Date(Date.UTC(year, month1, 0)).getUTCDate();

/** Moves by whole months, aiming for `day` and clamping to the end of shorter months. */
export function addMonths(iso: string, n: number, day = dayOfMonth(iso)): string {
  const [y, m] = iso.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth() + 1;
  return fromUtc(Date.UTC(year, month - 1, Math.min(day, daysInMonth(year, month))));
}

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(toUtc(iso));

export const formatDate = (iso: string) => format(iso, { month: 'short', day: 'numeric', year: 'numeric' });
export const formatShort = (iso: string) => format(iso, { month: 'short', day: 'numeric' });
export const formatMonth = (iso: string) => format(iso, { month: 'long', year: 'numeric' });
export const monthName = (iso: string) => format(iso, { month: 'long' });

export function relativeDays(from: string, to: string): string {
  const n = daysBetween(from, to);
  if (n === 0) return 'Today';
  return n === 1 ? 'In 1 day' : `In ${n} days`;
}
