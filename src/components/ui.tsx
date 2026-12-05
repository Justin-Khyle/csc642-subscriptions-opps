// Small shared controls, so every screen looks and behaves the same way.
import { Bell, X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { serviceFor } from '../domain/catalog';
import { relativeDays } from '../domain/dates';
import { reminderDue } from '../domain/subscriptions';
import type { Status, Subscription } from '../domain/types';
import { LOGOS } from './logos';

// Known services show their logo; anything typed in by hand falls back to its initials.
// Both are decorative because the service name is always written next to the tile.
export function ServiceTile({ name, large }: { name: string; large?: boolean }) {
  const logo = LOGOS[serviceFor(name)?.id ?? ''];
  return (
    <span className={`tile${large ? ' tile-large' : ''}`} style={{ background: logo?.background ?? 'var(--accent)' }} aria-hidden="true">
      {logo ? <img src={logo.src} alt="" /> : name.trim().slice(0, 2)}
    </span>
  );
}

export const STATUS_LABEL: Record<Status, string> = { active: 'Active', paused: 'Paused', cancelled: 'Cancelled', trial: 'Trial' };

// The word is always shown, so status never depends on colour alone.
export const StatusBadge = ({ status }: { status: Status }) => <span className={`badge badge-${status}`}>{STATUS_LABEL[status]}</span>;

export function RenewalChip({ s, today }: { s: Subscription; today: string }) {
  if (s.status === 'paused' || s.status === 'cancelled') return <span className="muted">—</span>;
  const soon = reminderDue(s, today);
  return (
    <span className={`chip${soon ? ' chip-soon' : ''}`}>
      <Bell size={16} aria-hidden="true" />
      {s.status === 'trial' ? 'Trial ends: ' : ''}
      {relativeDays(today, s.nextRenewal)}
    </span>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="toggle" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

// The native <dialog> gives focus trapping, Escape to close and a backdrop for free.
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <header className="row between">
        <h2 id={heading} className="modal-title">{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
