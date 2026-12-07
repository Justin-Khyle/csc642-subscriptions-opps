// Every change to the user's data is one of these actions, so state changes are
// easy to follow and every screen stays in step.
import { rollForward } from './subscriptions';
import type { Status, Subscription } from './types';

export type Action =
  | { type: 'add'; subscription: Subscription }
  | { type: 'update'; subscription: Subscription }
  | { type: 'setStatus'; id: string; status: Status; today: string }
  | { type: 'patch'; id: string; changes: Partial<Pick<Subscription, 'reminderOn' | 'reminderDays' | 'notes'>> }
  | { type: 'replace'; list: Subscription[] }
  | { type: 'newDay'; today: string };

export function reducer(list: Subscription[], action: Action): Subscription[] {
  const change = (id: string, fn: (s: Subscription) => Subscription) => list.map((s) => (s.id === id ? fn(s) : s));
  switch (action.type) {
    case 'add':
      // Append only: adding must never hide or remove what is already tracked.
      return [...list, action.subscription];
    case 'update':
      return change(action.subscription.id, () => action.subscription);
    case 'setStatus':
      // Move a stale date forward under the OLD status first, so resuming a paused
      // plan never invents charges for the time it was paused.
      return change(action.id, (s) => {
        const rolled = rollForward(s, action.today);
        const stopping = action.status === 'paused' || action.status === 'cancelled';
        // An unchanged date means the trial end has not passed, so it is still a trial.
        const status = action.status === 'active' && s.wasTrial && rolled.nextRenewal === s.nextRenewal ? 'trial' : action.status;
        return { ...rolled, status, wasTrial: stopping ? s.status === 'trial' || s.wasTrial : undefined };
      });
    case 'patch':
      return change(action.id, (s) => ({ ...s, ...action.changes }));
    case 'replace':
      return action.list;
    case 'newDay':
      return list.map((s) => rollForward(s, action.today));
  }
}
