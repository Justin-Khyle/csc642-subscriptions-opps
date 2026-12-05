// One form for adding (blank or pre-filled) and editing.
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CATEGORIES, SERVICES } from '../domain/catalog';
import { addDays } from '../domain/dates';
import { formatCents, parsePrice } from '../domain/money';
import { fromDraft, latestRenewal, validateDraft } from '../domain/subscriptions';
import type { Draft, DraftErrors, Subscription } from '../domain/types';
import { useStore } from '../state/store';
import { Modal } from './ui';

function initialDraft(today: string, existing?: Subscription, serviceId?: string): Draft {
  if (existing) {
    return {
      name: existing.name, price: (existing.priceCents / 100).toFixed(2), cycle: existing.cycle, category: existing.category,
      nextRenewal: existing.nextRenewal, reminderDays: existing.reminderDays, notes: existing.notes, trial: existing.status === 'trial',
    };
  }
  const service = SERVICES.find((s) => s.id === serviceId);
  return {
    name: service?.name ?? '', price: service ? (service.priceCents / 100).toFixed(2) : '', cycle: service?.cycle ?? 'monthly',
    category: service?.category ?? '', nextRenewal: service ? addDays(today, service.renewsIn) : '', reminderDays: 3, notes: '', trial: false,
  };
}

export function SubscriptionForm({ serviceId, editId }: { serviceId?: string; editId?: string }) {
  const { list, today, dispatch, open, notify } = useStore();
  const navigate = useNavigate();
  const existing = list.find((s) => s.id === editId);
  const [draft, setDraft] = useState(() => initialDraft(today, existing, serviceId));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    // After a failed save, re-check while typing so errors clear as they are fixed.
    if (tried) setErrors(validateDraft(next, list, today, editId));
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const found = validateDraft(draft, list, today, editId);
    setErrors(found);
    setTried(true);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const saved = fromDraft(draft, editId ?? crypto.randomUUID(), existing);
    dispatch({ type: existing ? 'update' : 'add', subscription: saved });
    open(null);
    if (existing) {
      notify(`Changes saved. ${saved.name} is ${formatCents(saved.priceCents)} per ${saved.cycle === 'yearly' ? 'year' : 'month'}.`);
    } else {
      notify(`${saved.name} added. Your reminders and totals are updated.`);
      // The first plan lands on the dashboard; later ones show the full list.
      navigate(list.length ? '/subscriptions' : '/');
    }
  };

  const field = (key: keyof Draft, label: string, control: (props: { name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode) => (
    <label className="field">
      <span>{label}</span>
      {control({ name: key, 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `${key}-error` : undefined })}
      {errors[key] && <span className="error" id={`${key}-error`}>{errors[key]}</span>}
    </label>
  );

  const cents = parsePrice(draft.price);

  return (
    <Modal title={existing ? `Edit ${existing.name}` : 'Add subscription'} onClose={() => open(null)}>
      <p>Keep the next renewal in view.</p>
      <form ref={form} onSubmit={save} noValidate>
        {field('name', 'Subscription name', (p) => <input {...p} value={draft.name} maxLength={40} onChange={(e) => set('name', e.target.value)} placeholder="Such as Netflix" />)}
        <div className="columns">
          {field('price', 'Price (USD)', (p) => <input {...p} inputMode="decimal" value={draft.price} onChange={(e) => set('price', e.target.value)} placeholder="Enter price" />)}
          {field('cycle', 'Billing cycle', (p) => (
            <select {...p} value={draft.cycle} onChange={(e) => set('cycle', e.target.value as Draft['cycle'])}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          ))}
          {field('category', 'Category', (p) => (
            <select {...p} value={draft.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          ))}
          {field('nextRenewal', 'Next renewal', (p) => <input {...p} type="date" min={today} max={latestRenewal(today)} value={draft.nextRenewal} onChange={(e) => set('nextRenewal', e.target.value)} />)}
        </div>
        {draft.cycle === 'yearly' && cents !== null && <p className="muted">{formatCents(cents)} billed yearly · {formatCents(Math.round(cents / 12))} monthly equivalent</p>}
        {field('reminderDays', 'Remind me', (p) => (
          <select {...p} value={draft.reminderDays} onChange={(e) => set('reminderDays', Number(e.target.value))}>
            <ReminderOptions />
          </select>
        ))}
        {/* A stopped plan cannot become a trial, so the box is only offered when it would do something. */}
        {existing?.status !== 'paused' && existing?.status !== 'cancelled' && (
          <label className="check">
            <input type="checkbox" checked={draft.trial} onChange={(e) => set('trial', e.target.checked)} />
            Free trial (the date above is when billing starts)
          </label>
        )}
        {field('notes', 'Notes (optional)', (p) => <input {...p} value={draft.notes} maxLength={400} onChange={(e) => set('notes', e.target.value)} placeholder="Review this plan before the next renewal." />)}
        {Object.keys(errors).length > 0 && <p className="error" role="alert">Complete the highlighted details to save.</p>}
        <div className="actions">
          <button type="button" className="button secondary" onClick={() => open(null)}>Cancel</button>
          <button type="submit" className="button">{existing ? 'Save changes' : 'Save subscription'}</button>
        </div>
      </form>
    </Modal>
  );
}

export const ReminderOptions = () => (
  <>
    <option value={1}>1 day before</option>
    <option value={3}>3 days before</option>
    <option value={7}>7 days before</option>
  </>
);
