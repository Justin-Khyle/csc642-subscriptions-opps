import { Bell, Layers, LayoutDashboard } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { createSampleData } from '../domain/seed';
import { useStore } from '../state/store';
import { Dialogs } from './Dialogs';

export function Layout({ children }: { children: ReactNode }) {
  const { dispatch, today, notice, notify } = useStore();
  const navigate = useNavigate();

  // Confirmations expire on their own so an old message never follows the user around.
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => notify(''), 6000);
    return () => window.clearTimeout(timer);
  }, [notice, notify]);

  const restart = (sample: boolean) => {
    dispatch({ type: 'replace', list: sample ? createSampleData(today) : [] });
    notify(sample ? 'Sample data restored.' : 'Started with an empty list.');
    navigate('/');
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Subscriptions home"><Layers size={20} aria-hidden="true" /> Subscriptions</Link>
        <nav aria-label="Main">
          <NavLink to="/" end><LayoutDashboard size={20} aria-hidden="true" /> Dashboard</NavLink>
          <NavLink to="/subscriptions"><Layers size={20} aria-hidden="true" /> Subscriptions</NavLink>
        </nav>
        <div className="sidebar-note">
          <Bell size={20} aria-hidden="true" />
          <strong>One less thing to track.</strong>
          <span>Renewal reminders live with your subscriptions.</span>
        </div>
        <div className="demo">
          <span className="muted">Demo data</span>
          <button type="button" className="link" onClick={() => restart(true)}>Reset sample</button>
          <button type="button" className="link" onClick={() => restart(false)}>Start empty</button>
        </div>
        <div className="profile">
          <span className="avatar" aria-hidden="true">642</span>
          <span><strong>642Student</strong><br /><span className="muted">Personal workspace</span></span>
        </div>
      </aside>
      <main>
        {/* The live region stays mounted so screen readers announce each new message. */}
        <div role="status">
          {notice && (
            <div className="banner">
              <span>{notice}</span>
              <button type="button" onClick={() => notify('')}>Dismiss</button>
            </div>
          )}
        </div>
        {children}
      </main>
      <Dialogs />
    </div>
  );
}
