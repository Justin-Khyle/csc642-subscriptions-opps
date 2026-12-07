// Checks what comes back from browser storage. It may be old, hand-edited or half written,
// and one bad entry should not blank the whole app or cost the user the good ones.
import type { Subscription } from './types';

const STATUSES = ['active', 'paused', 'cancelled', 'trial'];
const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function isSubscription(v: unknown): v is Subscription {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Record<string, unknown>;
  return (
    ['id', 'name', 'category', 'notes'].every((key) => typeof s[key] === 'string') &&
    ['priceCents', 'billingDay', 'reminderDays'].every((key) => Number.isFinite(s[key])) &&
    (s.cycle === 'monthly' || s.cycle === 'yearly') &&
    STATUSES.includes(s.status as string) &&
    typeof s.reminderOn === 'boolean' &&
    (s.wasTrial === undefined || typeof s.wasTrial === 'boolean') &&
    isDate(s.nextRenewal) &&
    Array.isArray(s.history) &&
    s.history.every((c) => isDate(c?.date) && Number.isFinite(c?.amountCents))
  );
}

/** The usable plans, or null when the saved value is not worth keeping at all. */
export function restore(saved: unknown): Subscription[] | null {
  if (!Array.isArray(saved)) return null;
  const good = saved.filter(isSubscription);
  return saved.length && !good.length ? null : good;
}
