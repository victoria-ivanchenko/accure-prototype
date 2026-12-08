import { asset } from './icons';
import { NavPill } from '../nav/NavPill';
import './TopBar.css';

type TopBarProps = {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  onExport: () => void;
  onToggleNotifications: () => void;
  notificationsOpen: boolean;
};

export function TopBar({ sidebarOpen, onOpenSidebar, onExport, onToggleNotifications, notificationsOpen }: TopBarProps) {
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
        <NavPill className="topbar__plant">
          <img src={asset('plant-selector.svg')} alt="" width={24} height={24} />
          <span>Plant A</span>
          <img src={asset('chevron-down.svg')} alt="" width={20} height={20} />
        </NavPill>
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
