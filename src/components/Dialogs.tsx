// Only one dialog is open at a time; the store says which.
import { useState } from 'react';
import { useStore } from '../state/store';
import { CalendarDialog } from './CalendarDialog';
import { ServicePicker } from './ServicePicker';
import { SubscriptionForm } from './SubscriptionForm';
import { Modal } from './ui';

export function Dialogs() {
  const { dialog } = useStore();
  switch (dialog?.kind) {
    case 'pick': return <ServicePicker />;
    case 'form': return <SubscriptionForm serviceId={dialog.serviceId} editId={dialog.editId} />;
    case 'confirm': return <Confirm id={dialog.id} to={dialog.to} />;
    case 'calendar': return <CalendarDialog />;
    case 'notes': return <Notes id={dialog.id} />;
    default: return null;
  }
}

function Confirm({ id, to }: { id: string; to: 'paused' | 'cancelled' }) {
  const { list, today, dispatch, open, notify } = useStore();
  const s = list.find((item) => item.id === id);
  if (!s) return null;
  const cancel = to === 'cancelled';
  const close = () => open(null);
  return (
    <Modal title={cancel ? `Mark ${s.name} as cancelled?` : `Pause tracking for ${s.name}?`} onClose={close}>
      <p>
        {cancel
          ? `Stop future renewals in this tracker. Cancel with ${s.name} first to stop billing. Your history and notes stay saved, and you can undo this change.`
          : `Future payments are excluded from estimates and reminders. Your history and notes stay saved. This does not pause billing with ${s.name}.`}
      </p>
      <div className="actions">
        <button type="button" className="button secondary" onClick={close}>Keep tracking</button>
        <button
          type="button"
          className="button"
          onClick={() => {
            dispatch({ type: 'setStatus', id, status: to, today });
            notify(cancel ? `${s.name} marked as cancelled. Your totals are updated.` : `Tracking paused for ${s.name}. Your totals are updated.`);
            close();
          }}
        >
          {cancel ? 'Mark as cancelled' : 'Pause tracking'}
        </button>
      </div>
    </Modal>
  );
}

function Notes({ id }: { id: string }) {
  const { list, dispatch, open, notify } = useStore();
  const s = list.find((item) => item.id === id);
  const [text, setText] = useState(s?.notes ?? '');
  if (!s) return null;
  return (
    <Modal title="Edit notes" onClose={() => open(null)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: 'patch', id, changes: { notes: text.trim() } });
          notify('Notes saved.');
          open(null);
        }}
      >
        <label className="field">
          <span>Notes for {s.name}</span>
          <textarea rows={4} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
        </label>
        <div className="actions">
          <button type="button" className="button secondary" onClick={() => setText('Review this plan before the next renewal.')}>Use review reminder</button>
          <button type="button" className="button secondary" onClick={() => open(null)}>Cancel</button>
          <button type="submit" className="button">Save notes</button>
        </div>
      </form>
    </Modal>
  );
}
