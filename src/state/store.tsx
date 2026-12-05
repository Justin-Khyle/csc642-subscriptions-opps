// One shared store: the list of subscriptions, "today", the open dialog and the
// confirmation banner. Saved to localStorage so a refresh keeps the user's work.
import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { todayIso } from '../domain/dates';
import { reducer, type Action } from '../domain/reducer';
import { restore } from '../domain/saved';
import { createSampleData } from '../domain/seed';
import { rollForward } from '../domain/subscriptions';
import type { Subscription } from '../domain/types';

const KEY = 'subscriptions-opps:v1';

function load(today: string): Subscription[] {
  try {
    const saved = restore(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
    if (saved) return saved.map((s) => rollForward(s, today));
  } catch {
    // Storage can be blocked or hold broken JSON; the sample data is a safe fallback.
  }
  return createSampleData(today);
}

export type Dialog =
  | { kind: 'pick' }
  | { kind: 'form'; serviceId?: string; editId?: string }
  | { kind: 'confirm'; id: string; to: 'paused' | 'cancelled' }
  | { kind: 'calendar' }
  | { kind: 'notes'; id: string }
  | null;

interface Store {
  list: Subscription[];
  today: string;
  dispatch: (action: Action) => void;
  dialog: Dialog;
  open: (dialog: Dialog) => void;
  notice: string;
  notify: (message: string) => void;
}

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState(() => todayIso());
  const [list, dispatch] = useReducer(reducer, today, load);
  const [dialog, open] = useState<Dialog>(null);
  const [notice, notify] = useState('');

  // A tab can stay open overnight. Look again each minute and whenever it comes back into
  // view, so "In 1 day" and the totals never describe yesterday.
  useEffect(() => {
    const check = () => {
      const now = todayIso();
      if (now === today) return;
      setToday(now);
      dispatch({ type: 'newDay', today: now });
    };
    const timer = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [today]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
      // Private windows may refuse writes. The app still works for this visit.
    }
  }, [list]);

  const value = useMemo(() => ({ list, today, dispatch, dialog, open, notice, notify }), [list, today, dialog, notice]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
