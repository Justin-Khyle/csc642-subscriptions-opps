import { CalendarDays, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { RenewalChip, ServiceTile, STATUS_LABEL, StatusBadge, Toggle } from '../components/ui';
import { formatCents } from '../domain/money';
import { dueWithin, monthlyCents, totals, yearlyCents } from '../domain/subscriptions';
import { useStore } from '../state/store';

export function Subscriptions() {
  const { list, today, open, dispatch } = useStore();
  // Filters live in the address bar, so "Back" from a detail page keeps them.
  const [params, setParams] = useSearchParams();
  const [panel, setPanel] = useState(false);
  const query = params.get('q') ?? '';
  const sort = params.get('sort') ?? 'renewal';
  const category = params.get('category') ?? '';
  const status = params.get('status') ?? '';
  const week = params.get('week') === '1';
  const yearly = params.get('view') === 'yearly';

  const set = (key: string, value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });

  const due = dueWithin(list, today, 7);
  const rows = (week ? due : list)
    .filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((s) => !category || s.category === category)
    .filter((s) => !status || s.status === status)
    .sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'price') return monthlyCents(b) - monthlyCents(a);
      // Plans with nothing upcoming sink to the bottom of the date order.
      const rank = (s: typeof a) => (s.status === 'paused' || s.status === 'cancelled' ? '9999' : s.nextRenewal);
      return rank(a).localeCompare(rank(b));
    });
  const activeFilters = [category, status, week].filter(Boolean).length;
  const t = totals(list);
  const categories = [...new Set(list.map((s) => s.category))].sort();

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Every plan, one place</p>
          <h1>All subscriptions</h1>
          <p>Keep your plans and renewal reminders together.</p>
        </div>
        <button type="button" className="button" onClick={() => open({ kind: 'pick' })}><Plus size={20} aria-hidden="true" /> Add subscription</button>
      </header>

      <section className="card summary">
        <div><h3>Monthly total</h3><p className="figure small">{formatCents(t.monthlyCents)}</p></div>
        <div><h3>Active plans</h3><p className="figure small">{t.activeCount}</p></div>
        <button type="button" className="stat-button" aria-pressed={week} onClick={() => set('week', week ? '' : '1')}>
          <span>Renewing this week</span><span className="figure small">{due.length}</span><span className="muted">{week ? 'Showing only these' : 'Select to filter'}</span>
        </button>
        <button type="button" className="button secondary" onClick={() => open({ kind: 'calendar' })}><CalendarDays size={20} aria-hidden="true" /> Renewal calendar</button>
      </section>

      <div className="toolbar">
        <label className="field search"><span>Search subscriptions</span><input type="search" value={query} placeholder="Search by service name" onChange={(e) => set('q', e.target.value)} /></label>
        <label className="field"><span>Sort by</span>
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'renewal' ? '' : e.target.value)}>
            <option value="renewal">Next renewal</option>
            <option value="name">Name (A–Z)</option>
            <option value="price">Price (high to low)</option>
          </select>
        </label>
        <button type="button" className="button secondary" aria-expanded={panel} onClick={() => setPanel(!panel)}>
          <SlidersHorizontal size={18} aria-hidden="true" /> Filters{activeFilters ? ` (${activeFilters})` : ''}
        </button>
        <div className="segmented" role="group" aria-label="Show cost as">
          <button type="button" aria-pressed={!yearly} onClick={() => set('view', '')}>Monthly</button>
          <button type="button" aria-pressed={yearly} onClick={() => set('view', 'yearly')}>Yearly</button>
        </div>
      </div>

      {panel && (
        <section className="card filters" aria-label="Filters">
          <label className="field"><span>Category</span>
            <select value={category} onChange={(e) => set('category', e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field"><span>Status</span>
            <select value={status} onChange={(e) => set('status', e.target.value)}>
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button type="button" className="button" onClick={() => setPanel(false)}>Done</button>
        </section>
      )}

      <p className="muted" aria-live="polite">Showing {rows.length} of {list.length}</p>

      {rows.length ? (
        <section className="card table">
          <div className="table-row table-head" aria-hidden="true"><span>Service</span><span>{yearly ? 'Yearly equiv.' : 'Monthly equiv.'}</span><span>Next renewal</span><span>Status</span><span>Reminder</span><span /></div>
          <ul className="rows">
            {rows.map((s) => (
              <li key={s.id} className="table-row">
                <Link to={`/subscriptions/${s.id}`} className="row gap cell-service">
                  <ServiceTile name={s.name} />
                  <span><strong>{s.name}</strong><br /><span className="muted">{s.category}</span></span>
                </Link>
                <span className="cell-cost"><strong>{formatCents(yearly ? yearlyCents(s) : monthlyCents(s))}</strong><br /><span className="muted">per {yearly ? 'year' : 'month'}</span></span>
                <span className="cell-renewal"><RenewalChip s={s} today={today} /></span>
                <span className="cell-status"><StatusBadge status={s.status} /></span>
                <span className="cell-reminder row gap">
                  {s.status === 'active' || s.status === 'trial' ? (
                    <>
                      <Toggle checked={s.reminderOn} label={`Reminder for ${s.name}`} onChange={(on) => dispatch({ type: 'patch', id: s.id, changes: { reminderOn: on } })} />
                      <span>{s.reminderOn ? `${s.reminderDays} day${s.reminderDays > 1 ? 's' : ''} before` : 'Off'}</span>
                    </>
                  ) : <span className="muted">Off</span>}
                </span>
                <Link to={`/subscriptions/${s.id}`} className="cell-go icon-button" aria-label={`View ${s.name}`}><ChevronRight size={20} /></Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="card empty">
          <h2>{list.length ? 'No matches found' : 'No subscriptions yet'}</h2>
          <p>{list.length ? 'Try another service name or clear your filters.' : 'Add a service to see its cost and renewal date.'}</p>
          {list.length > 0 && <button type="button" className="button secondary start" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
        </section>
      )}
      <p className="muted">Compare fairly: annual plans ÷ 12 for monthly costs; monthly plans × 12 for yearly costs. Sample prices in USD.</p>
    </>
  );
}
