// A button that opens a short list of statuses. A native <select> could not be styled
// consistently across browsers, so this rebuilds the few behaviours we need from it:
// arrow keys, Escape, closing on outside focus, and a tick on the current value.
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Status } from '../domain/types';
import { STATUS_LABEL } from './ui';

export function StatusMenu({ value, choices, onChange }: { value: Status; choices: Status[]; onChange: (to: Status) => void }) {
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = () => [...root.current!.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')];

  // Opening moves focus onto the current status, so the keyboard starts in a sensible place.
  useEffect(() => {
    if (expanded) items()[choices.indexOf(value)]?.focus();
  }, [expanded]);

  const close = () => {
    setExpanded(false);
    trigger.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!expanded) return;
    if (e.key === 'Escape') return close();
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const list = items();
    const from = list.indexOf(document.activeElement as HTMLButtonElement);
    list[(from + step + list.length) % list.length].focus();
  };

  return (
    <div
      ref={root}
      className="status-menu"
      onKeyDown={onKeyDown}
      // relatedTarget is where focus is going; anywhere outside this widget closes it.
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setExpanded(false)}
    >
      <button
        ref={trigger}
        type="button"
        className={`status-trigger tone-${value}`}
        aria-haspopup="menu"
        aria-expanded={expanded}
        aria-label={`Change status, currently ${STATUS_LABEL[value]}`}
        // Safari does not focus buttons on click, which would break the blur check above.
        onClick={(e) => {
          e.currentTarget.focus();
          setExpanded(!expanded);
        }}
      >
        <span className="status-dot" aria-hidden="true" />
        {STATUS_LABEL[value]}
        <ChevronDown size={18} className="chevron" aria-hidden="true" />
      </button>
      {expanded && (
        <div role="menu" aria-label="Status" className="status-list">
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              role="menuitemradio"
              aria-checked={choice === value}
              className={`tone-${choice}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                // Focus the trigger first so a confirmation dialog can hand focus back to it.
                close();
                onChange(choice);
              }}
            >
              <span className="status-dot" aria-hidden="true" />
              {STATUS_LABEL[choice]}
              {choice === value && <Check size={18} className="chevron" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
