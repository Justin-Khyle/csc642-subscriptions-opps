import { describe, expect, it } from 'vitest';
import { addDays, addMonths, daysBetween } from './dates';
import { createSampleData } from './seed';
import { dueWithin, totals, validateDraft, rollForward } from './subscriptions';
import { reducer } from './reducer';

const TODAY = '2026-11-03';
const sample = () => createSampleData(TODAY);
const netflix = () => sample().find((s) => s.id === 'netflix')!;

describe('dates', () => {
  it('clamps month-end instead of spilling into the next month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2027-01-31', 2)).toBe('2027-03-31');
  });
  it('counts whole days across a daylight saving change', () => {
    expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('totals', () => {
  it('matches the numbers in the Figma dashboard', () => {
    const t = totals(sample());
    expect(t.monthlyCents).toBe(8044);
    expect(t.yearlyCents).toBe(96528);
    expect(t.activeCount).toBe(8);
    expect(dueWithin(sample(), TODAY, 7).map((s) => s.id)).toEqual(['netflix', 'icloud', 'notion', 'spotify']);
    expect(dueWithin(sample(), TODAY, 7).reduce((n, s) => n + s.priceCents, 0)).toBe(3947);
  });
});

describe('status changes', () => {
  it('drops cancelled plans from totals and can undo', () => {
    const cancelled = reducer(sample(), { type: 'setStatus', id: 'netflix', status: 'cancelled', today: TODAY });
    expect(totals(cancelled).monthlyCents).toBe(8044 - 1549);
    const undone = reducer(cancelled, { type: 'setStatus', id: 'netflix', status: 'active', today: TODAY });
    expect(totals(undone).monthlyCents).toBe(8044);
  });
  it('resumes a paused trial as a trial, unless the trial ended while paused', () => {
    const list = [{ ...netflix(), status: 'trial' as const, nextRenewal: '2026-11-10' }];
    const paused = reducer(list, { type: 'setStatus', id: 'netflix', status: 'paused', today: TODAY });
    expect(reducer(paused, { type: 'setStatus', id: 'netflix', status: 'active', today: TODAY })[0].status).toBe('trial');
    expect(reducer(paused, { type: 'setStatus', id: 'netflix', status: 'active', today: '2026-11-20' })[0].status).toBe('active');
  });
  it('lists a trial ending this week as due', () => {
    const list = [{ ...netflix(), status: 'trial' as const, nextRenewal: '2026-11-05' }];
    expect(dueWithin(list, TODAY, 7).map((s) => s.id)).toEqual(['netflix']);
  });
});

describe('rollForward', () => {
  it('records charges for renewals that passed while the app was closed', () => {
    const later = rollForward(netflix(), '2027-01-05');
    expect(later.nextRenewal).toBe('2027-02-04');
    expect(later.history.length).toBe(netflix().history.length + 3);
  });
  it('adds no charges to a paused plan', () => {
    const later = rollForward({ ...netflix(), status: 'paused' }, '2027-01-05');
    expect(later.history.length).toBe(netflix().history.length);
  });
  it('keeps the billing day after a short month', () => {
    const s = rollForward({ ...netflix(), nextRenewal: '2027-01-31', billingDay: 31 }, '2027-03-01');
    expect(s.nextRenewal).toBe('2027-03-31');
  });
});

describe('validateDraft', () => {
  const draft = { name: 'Hulu', price: '9.99', cycle: 'monthly' as const, category: 'Entertainment', nextRenewal: '2026-11-20', reminderDays: 3, notes: '', trial: false };
  it('accepts a complete draft', () => expect(validateDraft(draft, [], TODAY)).toEqual({}));
  it('flags missing, malformed and past values', () => {
    const errors = validateDraft({ ...draft, name: ' ', price: '9.999', category: '', nextRenewal: '2026-11-01' }, [], TODAY);
    expect(Object.keys(errors).sort()).toEqual(['category', 'name', 'nextRenewal', 'price']);
  });
  it('blocks duplicates regardless of case, but lets a plan keep its own name', () => {
    expect(validateDraft({ ...draft, name: 'netflix' }, sample(), TODAY).name).toBeTruthy();
    expect(validateDraft({ ...draft, name: 'Netflix' }, sample(), TODAY, 'netflix')).toEqual({});
  });
});

describe('adding', () => {
  it('keeps every existing plan (the Phase 4 add-flow bug)', () => {
    const next = reducer(sample(), { type: 'add', subscription: { ...netflix(), id: 'x', name: 'Hulu' } });
    expect(next.length).toBe(9);
  });
});
