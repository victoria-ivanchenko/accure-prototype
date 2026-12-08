import { useCallback, useRef, useState } from 'react';
import { asset } from './icons';
import { useDismiss } from './useDismiss';
import { NavigationPanel } from '../power/NavigationPanel';
import { initialSelection } from '../../data/power';
import './TopBar.css';

type TopBarProps = {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  onExport: () => void;
  onToggleNotifications: () => void;
  notificationsOpen: boolean;
};

export function TopBar({ sidebarOpen, onOpenSidebar, onExport, onToggleNotifications, notificationsOpen }: TopBarProps) {
  // The plant pill opens the Navigation tree (Figma "Navigation", node 6836:13659) as a popover.
  const [navOpen, setNavOpen] = useState(false);
  const [selected, setSelected] = useState(() => new Set(initialSelection));
  const navRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const closeNav = useCallback(() => {
    setNavOpen(false);
    pillRef.current?.focus();
  }, []);
  useDismiss(navRef, navOpen, closeNav);

  return (
    <header className="topbar">
      {!sidebarOpen && (
        <div className="topbar__collapsed-nav">
          <button type="button" className="topbar__open-nav" onClick={onOpenSidebar} aria-label="Expand navigation">
            <img src={asset('sidebar-open.svg')} alt="" width={24} height={24} />
            <span>Home</span>
          </button>
        </div>
      )}
      <div className="topbar__nav">
        <span className="topbar__title">Home</span>
        <div className="topbar__plant-wrap" ref={navRef}>
          <button
            ref={pillRef}
            type="button"
            className="topbar__plant"
            onClick={() => setNavOpen((open) => !open)}
            aria-expanded={navOpen}
            aria-haspopup="dialog"
          >
            <img src={asset('plant-selector.svg')} alt="" width={24} height={24} />
            <span>Plant A</span>
            <img src={asset('chevron-down.svg')} alt="" width={20} height={20} className={navOpen ? 'is-flipped' : undefined} />
          </button>
          {navOpen && (
            <div className="topbar__nav-popover">
              <NavigationPanel pinned={false} short={false} selected={selected} onSelectedChange={setSelected} onClose={closeNav} />
            </div>
          )}
        </div>
      </div>
      <div className="topbar__actions">
        <button type="button" className="outline-button" onClick={onExport}>
          <img src={asset('export.svg')} alt="" width={16} height={16} />
          Export
        </button>
        <button
          type="button"
          className="outline-button outline-button--icon"
          onClick={onToggleNotifications}
          aria-label="Notifications"
          aria-expanded={notificationsOpen}
        >
          <img src={asset('bell.svg')} alt="" width={16} height={16} />
        </button>
      </div>
    </header>
  );
}
