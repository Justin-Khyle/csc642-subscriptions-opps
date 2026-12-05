import { CalendarDays, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { PieChart } from '../components/PieChart';
import { RenewalChip, ServiceTile } from '../components/ui';
import { sliceColor } from '../domain/colors';
import { addDays, formatShort } from '../domain/dates';
import { formatCents } from '../domain/money';
import { createSampleData } from '../domain/seed';
import { dueWithin, isBilling, monthlyCents, totals } from '../domain/subscriptions';
import { useStore } from '../state/store';

export function Dashboard() {
  const { list, today, open, dispatch } = useStore();
  const t = totals(list);
  const due = dueWithin(list, today, 7);
  const dueCents = due.reduce((sum, s) => sum + s.priceCents, 0);
  const slices = list.filter(isBilling).sort((a, b) => monthlyCents(b) - monthlyCents(a));
  const sliceTotal = slices.reduce((sum, s) => sum + monthlyCents(s), 0);
  const percent = (cents: number) => (cents / sliceTotal) * 100;

  if (!list.length) {
    return (
      <>
        <h1>Make room for a little clarity.</h1>
        <section className="card empty">
          <h2>Your subscriptions start here</h2>
          <p>Add one service you use. We’ll help you see its cost, renewal date, and reminder in one place.</p>
          <div className="row gap wrap">
            <button type="button" className="button" onClick={() => open({ kind: 'pick' })}>Add your first subscription</button>
            <button type="button" className="button secondary" onClick={() => dispatch({ type: 'replace', list: createSampleData(today) })}>Explore the sample dashboard</button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Your everyday, in view</p>
          <h1>Your monthly overview</h1>
          <p>Your spending first. Your next renewals, close at hand.</p>
        </div>
        <button type="button" className="button" onClick={() => open({ kind: 'pick' })}><Plus size={20} aria-hidden="true" /> Add subscription</button>
      </header>

      <div className="stats">
        <section className="card tinted"><h3>Total monthly spend</h3><p className="figure large">{formatCents(t.monthlyCents)}</p><p className="muted">{t.activeCount} active plan{t.activeCount === 1 ? '' : 's'} · normalized to a monthly cost</p></section>
        <section className="card"><h3>Yearly projection</h3><p className="figure">{formatCents(t.yearlyCents)}</p><p className="muted">Based on your current active plans</p></section>
        <section className="card"><h3>Due in the next 7 days</h3><p className="figure">{formatCents(dueCents)}</p><p className="muted">Upcoming tracked payments</p></section>
      </div>

      <div className="split">
        <section className="card">
          <div className="row between wrap gap">
            <h2>Renewing in the next 7 days</h2>
            <button type="button" className="button secondary" onClick={() => open({ kind: 'calendar' })}><CalendarDays size={20} aria-hidden="true" /> Renewal calendar</button>
          </div>
          <p>{due.length} renewal{due.length === 1 ? '' : 's'} · {formatCents(dueCents)} total · {formatShort(today)}–{formatShort(addDays(today, 6))}</p>
          <ul className="rows">
            {due.map((s) => (
              <li key={s.id}>
                <Link to={`/subscriptions/${s.id}`} className="renewal-row">
                  <ServiceTile name={s.name} />
                  <span className="grow"><strong>{s.name}</strong><br /><span className="muted">{s.category}</span></span>
                  <span>{formatCents(s.priceCents)}</span>
                  <RenewalChip s={s} today={today} />
                </Link>
              </li>
            ))}
          </ul>
          {/* The list link lives inside the card so the overview fits one screen on a laptop. */}
          <div className="row between wrap gap card-footer">
            <p className="muted">{due.length ? 'Reminders help you decide before you renew.' : 'Nothing due in the next 7 days.'}</p>
            <Link to="/subscriptions" className="button secondary">View all subscriptions</Link>
          </div>
        </section>

        <section className="card">
          <h2>Monthly breakdown</h2>
          <p>Share of {formatCents(t.monthlyCents)} / month</p>
          {slices.length ? (
            <>
              <PieChart shares={slices.map((s) => percent(monthlyCents(s)))} label="Pie chart of monthly spending. The list below gives each value." />
              <ul className="legend">
                {slices.map((s, i) => (
                  <li key={s.id}>
                    <span className="dot" style={{ background: sliceColor(i) }} />
                    <Link to={`/subscriptions/${s.id}`} className="grow">{s.name}</Link>
                    <strong>{formatCents(monthlyCents(s))}</strong>
                    <span className="muted share">{percent(monthlyCents(s)).toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted">No active plans to chart.</p>
          )}
        </section>
      </div>
    </>
  );
}
