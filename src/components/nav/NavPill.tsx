import { useCallback, useRef, useState, type ReactNode } from 'react';
import { NavigationPanel } from '../power/NavigationPanel';
import { useDismiss } from '../dashboard/useDismiss';
import { setSelection, useSelection } from '../shell/selectionState';
import './NavPill.css';

type NavPillProps = {
  /** The pill's own class, so each top bar keeps its look. */
  className: string;
  /** Icon, label and chevron as the page's design shows them. */
  children: ReactNode;
};

/** A top-bar selector pill that opens the Navigation tree (Figma "Navigation", node 6836:13659) under it. */
export function NavPill({ className, children }: NavPillProps) {
  const [open, setOpen] = useState(false);
  const selected = useSelection();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    pillRef.current?.focus();
  }, []);
  useDismiss(wrapRef, open, close);

  return (
    <div className={`nav-pill${open ? ' is-open' : ''}`} ref={wrapRef}>
      <button
        ref={pillRef}
        type="button"
        className={className}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {children}
      </button>
      {open && (
        <div className="nav-pill__popover">
          {/* No pin here: these pages have no column to dock the tree in. */}
          <NavigationPanel pinned={false} short={false} selected={selected} onSelectedChange={setSelection} onClose={close} />
        </div>
      )}
    </div>
  );
}
