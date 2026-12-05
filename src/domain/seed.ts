// Mock data. Dates are built relative to "today", so the demo always opens looking
// like the Figma prototype (Netflix renews tomorrow) instead of going stale.
import { SERVICES } from './catalog';
import { addDays, addMonths, dayOfMonth } from './dates';
import type { Subscription } from './types';

const NOTES: Record<string, string> = {
  netflix: 'Shared with family. Review the plan before the next price increase.',
};

export function createSampleData(today: string): Subscription[] {
  // Canva is left out so there is always one known service ready to add in a demo.
  return SERVICES.filter((s) => s.id !== 'canva').map((s) => {
    const nextRenewal = addDays(today, s.renewsIn);
    const history = [4, 3, 2, 1].map((monthsAgo) => ({
      date: addMonths(nextRenewal, -monthsAgo),
      // Netflix carries one price increase so the cost-history warning has something to show.
      amountCents: s.id === 'netflix' && monthsAgo > 2 ? 1499 : s.priceCents,
    }));
    return {
      id: s.id,
      name: s.name,
      category: s.category,
      priceCents: s.priceCents,
      cycle: s.cycle,
      nextRenewal,
      billingDay: dayOfMonth(nextRenewal),
      status: 'active' as const,
      reminderOn: true,
      reminderDays: 3,
      notes: NOTES[s.id] ?? 'Review this plan before the next renewal.',
      history,
    };
  });
}
