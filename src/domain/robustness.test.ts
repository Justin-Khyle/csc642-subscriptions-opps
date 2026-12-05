// Regression tests for problems found by deliberately trying to break the app.
import { describe, expect, it } from 'vitest';
import { sliceColor } from './colors';
import { createSampleData } from './seed';
import { restore } from './saved';
import { validateDraft } from './subscriptions';
import type { Draft } from './types';

const today = '2026-12-04';
const draft: Draft = { name: 'Gym', price: '30', cycle: 'monthly', category: 'Other', nextRenewal: today, reminderDays: 3, notes: '', trial: false };

describe('renewal date limits', () => {
  it('rejects a date absurdly far away', () => {
    expect(validateDraft({ ...draft, nextRenewal: '275000-01-01' }, [], today).nextRenewal).toBeTruthy();
    expect(validateDraft({ ...draft, nextRenewal: '2040-01-01' }, [], today).nextRenewal).toBeTruthy();
  });
  it('accepts a normal yearly date', () => {
    expect(validateDraft({ ...draft, nextRenewal: '2027-12-04' }, [], today).nextRenewal).toBeUndefined();
  });
});

describe('saved data', () => {
  const good = createSampleData(today)[0];
  it('keeps healthy entries and drops damaged ones', () => {
    expect(restore([{}, good, null, 7, { ...good, id: 'x', history: 'no' }])).toEqual([good]);
  });
  it('keeps a deliberately empty list', () => expect(restore([])).toEqual([]));
  it('gives up when nothing is usable', () => {
    expect(restore([{}])).toBeNull();
    expect(restore({ a: 1 })).toBeNull();
  });
});

describe('chart colours', () => {
  it('never repeats, however many plans there are', () => {
    expect(new Set(Array.from({ length: 40 }, (_, i) => sliceColor(i))).size).toBe(40);
  });
});
