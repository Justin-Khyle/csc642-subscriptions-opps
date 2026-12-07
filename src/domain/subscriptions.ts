// Pure rules about subscriptions. Nothing here touches React or the browser,
// which is what makes the money and date logic easy to test.
import { addDays, addMonths, daysBetween, dayOfMonth } from './dates';
import { parsePrice } from './money';
import type { Draft, DraftErrors, Subscription } from './types';

export const yearlyCents = (s: Subscription) => (s.cycle === 'yearly' ? s.priceCents : s.priceCents * 12);
export const monthlyCents = (s: Subscription) => Math.round(yearlyCents(s) / 12);

/** Only active plans cost money. Paused, cancelled and trial plans are left out of estimates. */
export const isBilling = (s: Subscription) => s.status === 'active';
/** Trials still have an important upcoming date (when they start charging). */
export const hasUpcomingDate = (s: Subscription) => s.status === 'active' || s.status === 'trial';

export function totals(list: Subscription[]) {
  const billing = list.filter(isBilling);
  const yearly = billing.reduce((sum, s) => sum + yearlyCents(s), 0);
  // Divide once at the end so several annual plans do not accumulate rounding error.
  return { monthlyCents: Math.round(yearly / 12), yearlyCents: yearly, activeCount: billing.length };
}

/** Active renewals and trial endings from today through the next `days - 1` days, soonest first. */
export function dueWithin(list: Subscription[], today: string, days: number) {
  return list
    .filter((s) => {
      const wait = daysBetween(today, s.nextRenewal);
      return hasUpcomingDate(s) && wait >= 0 && wait < days;
    })
    .sort((a, b) => a.nextRenewal.localeCompare(b.nextRenewal));
}

/** True once we are inside the reminder window the user chose. */
export const reminderDue = (s: Subscription, today: string) =>
  hasUpcomingDate(s) && s.reminderOn && daysBetween(today, s.nextRenewal) <= s.reminderDays;

export const nextDate = (s: Subscription, from: string) =>
  addMonths(from, s.cycle === 'yearly' ? 12 : 1, s.billingDay);

/**
 * Brings a stored plan up to date. Active plans collect a charge for every renewal
 * that has passed; paused or cancelled plans only move their date forward.
 */
export function rollForward(s: Subscription, today: string): Subscription {
  if (s.nextRenewal >= today) return s;
  let date = s.nextRenewal;
  let status = s.status;
  const history = [...s.history];
  while (date < today) {
    // A trial's first date is when it turns paid; every later one is a real charge.
    if (status === 'active') history.push({ date, amountCents: s.priceCents });
    if (status === 'trial') {
      status = 'active';
      history.push({ date, amountCents: s.priceCents });
    }
    date = nextDate(s, date);
  }
  return { ...s, status, nextRenewal: date, history };
}

/** Renewal dates that land inside one calendar month, used by the calendar. */
export function renewalsInMonth(list: Subscription[], monthStart: string) {
  const monthEnd = addDays(addMonths(monthStart, 1, 1), -1);
  const byDate = new Map<string, Subscription[]>();
  for (const s of list.filter(hasUpcomingDate)) {
    for (let date = s.nextRenewal; date <= monthEnd; date = nextDate(s, date)) {
      if (date >= monthStart) byDate.set(date, [...(byDate.get(date) ?? []), s]);
    }
  }
  return byDate;
}

/** Plain-language summary of how the price has moved. */
export function priceStory(s: Subscription) {
  for (let i = s.history.length - 1; i > 0; i--) {
    const diff = s.history[i].amountCents - s.history[i - 1].amountCents;
    if (diff !== 0) return { diffCents: diff, date: s.history[i].date };
  }
  return null;
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const findByName = (list: Subscription[], name: string) => list.find((s) => sameName(s.name, name));

/** No real plan renews further out than this; larger years are almost always typos. */
export const latestRenewal = (today: string) => addMonths(today, 60);

export function validateDraft(d: Draft, list: Subscription[], today: string, editingId?: string): DraftErrors {
  const errors: DraftErrors = {};
  const duplicate = findByName(list, d.name);
  if (!d.name.trim()) errors.name = 'Required: enter a subscription name.';
  else if (duplicate && duplicate.id !== editingId) errors.name = `${duplicate.name} is already tracked.`;
  if (parsePrice(d.price) === null) errors.price = 'Enter a price above $0, such as 9.99.';
  if (!d.category) errors.category = 'Required: choose a category.';
  if (!d.nextRenewal) errors.nextRenewal = 'Required: choose the next renewal date.';
  else if (d.nextRenewal < today) errors.nextRenewal = 'Choose today or a later date.';
  // Length is checked too: a six-digit year would sort wrongly as text.
  else if (d.nextRenewal.length !== 10 || d.nextRenewal > latestRenewal(today)) errors.nextRenewal = 'Choose a date within the next 5 years.';
  return errors;
}

/** Turns a validated draft into a plan, keeping history and reminder choice when editing. */
export function fromDraft(d: Draft, id: string, existing?: Subscription): Subscription {
  const dateChanged = existing?.nextRenewal !== d.nextRenewal;
  let status = existing?.status ?? 'active';
  if (status === 'active' && d.trial) status = 'trial';
  if (status === 'trial' && !d.trial) status = 'active';
  return {
    id,
    name: d.name.trim(),
    category: d.category,
    priceCents: parsePrice(d.price)!,
    cycle: d.cycle,
    nextRenewal: d.nextRenewal,
    billingDay: dateChanged || !existing ? dayOfMonth(d.nextRenewal) : existing.billingDay,
    status,
    reminderOn: existing?.reminderOn ?? true,
    reminderDays: d.reminderDays,
    notes: d.notes.trim(),
    history: existing?.history ?? [],
    wasTrial: existing?.wasTrial,
  };
}
