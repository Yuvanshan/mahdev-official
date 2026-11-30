import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface HeaderMenuProps {
  /** Trigger content (text only; the chevron is added here). */
  label: React.ReactNode;
  /** Gets the `close` callback so items can shut the menu after an action. */
  children: (close: () => void) => React.ReactNode;
  className?: string;
}

/** Header dropdown with the small white arrow: opens on hover, keyboard focus or tap; Escape or an outside tap closes it. */
export const HeaderMenu: React.FC<HeaderMenuProps> = ({ label, children, className = '' }) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div className={`mx-dd${open ? ' is-open' : ''} ${className}`} ref={root}>
      <button type="button" className="mx-dd-trigger" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {label}<ChevronDown size={16} aria-hidden="true" className="mx-dd-chev" />
      </button>
      <div className="mx-dd-menu">
        <div className="mx-dd-panel">
          <span className="mx-dd-arrow" aria-hidden="true" />
          {children(() => setOpen(false))}
        </div>
      </div>
    </div>
  );
};
