import { powerIcon } from './power/icons';
import { alertsAsset } from './alerts/icons';
import './ListTopBar.css';

const toolbar = [
  { label: 'Filter', icon: 'sliders-horizontal.svg' },
  { label: 'Sort', icon: 'sort-asc.svg' },
  { label: 'Group', icon: 'layout-grid.svg' },
  { label: 'Display', icon: 'columns.svg' },
];

/** Top bar of the Alerts and Tickets screens: page title, Portfolio pill and view toolbar. */
export function ListTopBar({ title }: { title: string }) {
  return (
    <header className="list-bar">
      <div className="list-bar__brand">
        <a className="list-bar__home" href="#/dashboard" aria-label={`${title}. Back to Portfolio Overview`}>
          <img src={powerIcon('sidebar-open')} alt="" width={24} height={24} />
          <span>{title}</span>
        </a>
      </div>

      <div className="list-bar__main">
        <button type="button" className="list-pill">
          <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
          <span>Portfolio</span>
          <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
        </button>

        <div className="list-toolbar" role="group" aria-label="View options">
          {toolbar.map((item) => (
            <button key={item.label} type="button" className="list-toolbar__item">
              <img src={alertsAsset(item.icon)} alt="" width={16} height={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
