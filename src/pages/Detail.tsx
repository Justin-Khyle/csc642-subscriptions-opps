import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { ReminderOptions } from '../components/SubscriptionForm';
import { StatusMenu } from '../components/StatusMenu';
import { RenewalChip, ServiceTile, Toggle } from '../components/ui';
import { serviceFor } from '../domain/catalog';
import { formatDate, monthName, relativeDays } from '../domain/dates';
import { formatCents } from '../domain/money';
import { hasUpcomingDate, monthlyCents, priceStory, yearlyCents } from '../domain/subscriptions';
import type { Status } from '../domain/types';
import { useStore } from '../state/store';

export function Detail() {
  const { id } = useParams();
  const { list, today, dispatch, open, notify } = useStore();
  const navigate = useNavigate();
  const s = list.find((item) => item.id === id);

  if (!s) {
    return (
      <section className="card empty">
        <h1>Subscription not found</h1>
        <Link to="/subscriptions" className="button start">Back to subscriptions</Link>
      </section>
    );
  }

  const service = serviceFor(s.name);
  const live = hasUpcomingDate(s);
  const story = priceStory(s);
  const per = s.cycle === 'yearly' ? 'year' : 'month';
  const total = s.history.reduce((sum, c) => sum + c.amountCents, 0);

  // Stopping asks for confirmation; restoring is harmless, so it happens at once.
  const changeStatus = (to: Status) => {
    if (to === s.status) return;
    if (to === 'paused' || to === 'cancelled') return open({ kind: 'confirm', id: s.id, to });
    dispatch({ type: 'setStatus', id: s.id, status: to, today });
    notify(`Tracking restored for ${s.name}. Your totals are updated.`);
  };
  const statusChoices: Status[] = s.status === 'trial' ? ['trial', 'active', 'paused', 'cancelled'] : ['active', 'paused', 'cancelled'];

  return (
    <>
      {/* History "back" preserves list filters; a direct visit falls back to the list. */}
      <button type="button" className="back" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/subscriptions'))}>
        <ChevronLeft size={18} aria-hidden="true" /> Back
      </button>
      <header className="page-header">
        <div className="row gap">
          <ServiceTile name={s.name} large />
          <div><h1>{s.name}</h1><p>{s.category} · {s.cycle === 'yearly' ? 'Yearly' : 'Monthly'} subscription</p></div>
        </div>
        <div className="row gap wrap">
          {/* The status control doubles as the menu, as in the prototype. */}
          <StatusMenu value={s.status} choices={statusChoices} onChange={changeStatus} />
          <button type="button" className="button" onClick={() => open({ kind: 'form', editId: s.id })}>Edit subscription</button>
        </div>
      </header>

      <div className="card facts">
        <div><h3>Monthly cost</h3><p className="figure">{formatCents(monthlyCents(s))}</p><p className="muted">{!live ? 'Last recorded monthly price' : s.cycle === 'yearly' ? `${formatCents(s.priceCents)} billed yearly ÷ 12` : 'Billed once a month'}</p></div>
        <div><h3>{s.status === 'trial' ? 'Trial ends' : 'Next renewal'}</h3><p className="figure">{live ? relativeDays(today, s.nextRenewal) : '—'}</p><p className="muted">{live ? formatDate(s.nextRenewal) : 'No future renewals tracked'}</p></div>
        <div><h3>Yearly projection</h3><p className="figure">{s.status === 'active' ? formatCents(yearlyCents(s)) : '—'}</p><p className="muted">{s.status === 'active' ? 'Based on the current price' : 'Excluded from spending estimates'}</p></div>
      </div>

      <div className="detail">
        <div className="card stack">
          <section>
            <h2>Cost history</h2>
            <p>{story ? `Your price ${story.diffCents > 0 ? 'increased' : 'dropped'} by ${formatCents(Math.abs(story.diffCents))} in ${monthName(story.date)}.` : s.history.length ? 'Your recorded price has stayed the same.' : 'Your first recorded charge will appear after renewal.'}</p>
            {live && s.history.length > 0 && s.history.at(-1)!.amountCents !== s.priceCents && <p><strong>Next charge: {formatCents(s.priceCents)} per {per}.</strong></p>}
            {s.history.length > 0 && (
              <>
                <table>
                  <thead><tr><th>Billed on</th><th>Amount</th><th>Change</th></tr></thead>
                  <tbody>
                    {s.history.map((charge, i) => {
                      const diff = i ? charge.amountCents - s.history[i - 1].amountCents : null;
                      return (
                        <tr key={charge.date}>
                          <td>{formatDate(charge.date)}</td>
                          <td>{formatCents(charge.amountCents)}</td>
                          <td className={diff && diff > 0 ? 'increase' : ''}>{diff === null ? '—' : diff === 0 ? 'No change' : `${diff > 0 ? '+' : '−'}${formatCents(Math.abs(diff))}`}</td>
                        </tr>
                      );
                    }).reverse()}
                  </tbody>
                </table>
                <p className="muted">{s.history.length} recorded charge{s.history.length > 1 ? 's' : ''} · {formatCents(total)} total</p>
              </>
            )}
          </section>
          <section>
            <h2>Notes</h2>
            <p>{s.notes || 'No notes yet.'}</p>
            <button type="button" className="button secondary" onClick={() => open({ kind: 'notes', id: s.id })}>Edit notes</button>
          </section>
        </div>

        <div className="side">
          {/* Phase 4 change: cancelling help comes first and stands apart from other settings. */}
          <section className="card cancel-card">
            <h2>How to cancel</h2>
            <p>{service?.cancelSteps ?? `Sign in to ${s.name}, open your account or billing settings, and look for the cancel option.`}</p>
            <a className="button" target="_blank" rel="noreferrer" href={service?.guideUrl ?? `https://www.google.com/search?q=${encodeURIComponent(`how to cancel ${s.name} subscription`)}`}>
              <ArrowUpRight size={20} aria-hidden="true" /> {service ? 'Open official guide' : 'Search for cancel steps'}
            </a>
            <p className="muted">This tracker does not stop provider billing.</p>
          </section>

          <div className="card stack">
            <section>
              {live ? (
                <>
                  <div className="row between"><h2>Renewal reminder</h2><Toggle checked={s.reminderOn} label="Renewal reminder" onChange={(on) => { dispatch({ type: 'patch', id: s.id, changes: { reminderOn: on } }); notify(on ? 'Reminder turned on.' : 'Reminder turned off. Your subscription stays active.'); }} /></div>
                  <p>A heads-up before your next payment.</p>
                  <label className="field"><span>Remind me</span>
                    <select value={s.reminderDays} disabled={!s.reminderOn} onChange={(e) => { dispatch({ type: 'patch', id: s.id, changes: { reminderDays: Number(e.target.value) } }); notify('Reminder timing saved.'); }}>
                      <ReminderOptions />
                    </select>
                  </label>
                  {s.reminderOn && <RenewalChip s={s} today={today} />}
                  <p className="muted">Turning this off only stops reminders. Your subscription stays active.</p>
                </>
              ) : (
                <><h2>{s.status === 'paused' ? 'Reminders paused' : 'Reminders off'}</h2><p>Restore tracking to receive renewal reminders again.</p></>
              )}
            </section>
            <section>
              {live ? (
                <>
                  <h2>Manage subscription</h2>
                  <p>Update your tracker after changing your plan with {s.name}.</p>
                  <button type="button" className="button secondary" onClick={() => changeStatus('paused')}>Pause tracking</button>
                  <button type="button" className="button danger" onClick={() => changeStatus('cancelled')}>Mark as cancelled</button>
                  <p className="muted">These actions update this tracker only.</p>
                </>
              ) : (
                <>
                  <h2>{s.status === 'paused' ? 'Tracking paused' : 'Subscription cancelled'}</h2>
                  <p>Future payments are excluded from your estimates. Your cost history and notes are kept.</p>
                  <button type="button" className="button" onClick={() => changeStatus('active')}>{s.status === 'paused' ? 'Resume tracking' : 'Undo cancellation'}</button>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
      <p className="muted">Sample subscription and charges for this demo. All amounts in USD.</p>
    </>
  );
}
