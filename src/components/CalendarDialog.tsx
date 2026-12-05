import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { addMonths, dayOfMonth, daysInMonth, formatDate, formatMonth } from '../domain/dates';
import { formatCents } from '../domain/money';
import { renewalsInMonth } from '../domain/subscriptions';
import { useStore } from '../state/store';
import { Modal, ServiceTile } from './ui';

export function CalendarDialog() {
  const { list, today, open } = useStore();
  const thisMonth = `${today.slice(0, 7)}-01`;
  const [month, setMonth] = useState(thisMonth);
  const [picked, setPicked] = useState('');
  const renewals = renewalsInMonth(list, month);

  const [year, m] = month.split('-').map(Number);
  // Weeks start on Monday; getUTCDay() counts from Sunday, hence the shift by 6.
  const blanks = (new Date(`${month}T00:00:00Z`).getUTCDay() + 6) % 7;
  const days = Array.from({ length: daysInMonth(year, m) }, (_, i) => `${month.slice(0, 8)}${String(i + 1).padStart(2, '0')}`);
  const go = (step: number) => {
    setMonth(addMonths(month, step, 1));
    setPicked('');
  };

  return (
    <Modal title="Renewal calendar" onClose={() => open(null)}>
      <div className="row between">
        <button type="button" className="icon-button" aria-label="Previous month" disabled={month <= thisMonth} onClick={() => go(-1)}><ChevronLeft size={20} /></button>
        <strong aria-live="polite">{formatMonth(month)}</strong>
        <button type="button" className="icon-button" aria-label="Next month" onClick={() => go(1)}><ChevronRight size={20} /></button>
      </div>
      <div className="calendar">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="muted" aria-hidden="true">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`blank-${i}`} />)}
        {days.map((date) => {
          const due = renewals.get(date);
          return (
            <button
              key={date}
              type="button"
              className={`day${due ? ' has-renewal' : ''}${date === today ? ' today' : ''}`}
              aria-pressed={picked === date}
              aria-label={`${formatDate(date)}${due ? `, ${due.length} renewal${due.length > 1 ? 's' : ''}` : ''}`}
              onClick={() => setPicked(date)}
            >
              {dayOfMonth(date)}
            </button>
          );
        })}
      </div>
      <p className="muted">• Renewal scheduled</p>
      <section className="well" aria-live="polite">
        <p className="eyebrow">Renewal details</p>
        {!picked && <p>Select a dotted day to see the renewal.</p>}
        {picked && !renewals.get(picked) && <p>Nothing renews on {formatDate(picked)}.</p>}
        {renewals.get(picked)?.map((s) => (
          <Link key={s.id} to={`/subscriptions/${s.id}`} className="row gap" onClick={() => open(null)}>
            <ServiceTile name={s.name} />
            <span className="grow">{s.name}{s.status === 'trial' ? ' (trial ends)' : ''}</span>
            <strong>{formatCents(s.priceCents)}</strong>
          </Link>
        ))}
      </section>
    </Modal>
  );
}
