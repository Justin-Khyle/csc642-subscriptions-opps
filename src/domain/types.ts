export type Cycle = 'monthly' | 'yearly';
export type Status = 'active' | 'paused' | 'cancelled' | 'trial';

export interface Charge {
  date: string; // YYYY-MM-DD
  amountCents: number;
}

export interface Subscription {
  id: string;
  name: string;
  category: string;
  /** What is billed each cycle. Money is kept in whole cents so totals never drift. */
  priceCents: number;
  cycle: Cycle;
  nextRenewal: string;
  /** Day of month the plan bills on, remembered so a Jan 31 plan returns to the 31st after February. */
  billingDay: number;
  status: Status;
  reminderOn: boolean;
  reminderDays: number;
  notes: string;
  history: Charge[]; // oldest first
  /** Set while a trial is paused or cancelled, so restoring it before the trial ends keeps it a trial. */
  wasTrial?: boolean;
}

/** What the add/edit form holds: raw strings, validated before they become a Subscription. */
export interface Draft {
  name: string;
  price: string;
  cycle: Cycle;
  category: string;
  nextRenewal: string;
  reminderDays: number;
  notes: string;
  trial: boolean;
}

export type DraftErrors = Partial<Record<keyof Draft, string>>;
