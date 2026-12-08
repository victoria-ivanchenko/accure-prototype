import type { ReactNode } from 'react';
import { powerIcon } from './power/icons';
import { alertsAsset } from './alerts/icons';
import { setNavOpen, useNavOpen } from './shell/navState';
import { NavPill } from './nav/NavPill';
import './ListTopBar.css';

const toolbar = [
  { label: 'Filter', icon: 'sliders-horizontal.svg' },
  { label: 'Sort', icon: 'sort-asc.svg' },
  { label: 'Group', icon: 'layout-grid.svg' },
  { label: 'Display', icon: 'columns.svg' },
];

/**
 * Top bar of the list and analytics screens: page title, Portfolio pill (unless `pill` replaces it) and,
 * on the right, the Filter / Sort / Group / Display toolbar unless `actions` replaces it.
 */
export function ListTopBar({ title, pill, actions }: { title: string; pill?: ReactNode; actions?: ReactNode }) {
  const navOpen = useNavOpen();
  return (
    <header className="list-bar">
      <div className="list-bar__brand">
        {navOpen ? (
          <span className="list-bar__title">{title}</span>
        ) : (
          <button type="button" className="list-bar__home" onClick={() => setNavOpen(true)} aria-label={`${title}. Expand navigation`}>
            <img src={powerIcon('sidebar-open')} alt="" width={24} height={24} />
            <span>{title}</span>
          </button>
        )}
      </div>

      <div className="list-bar__main">
        {pill ?? (
          <NavPill className="list-pill">
            <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
            <span>Portfolio</span>
            <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
          </NavPill>
        )}

        {actions ?? (
          <div className="list-toolbar" role="group" aria-label="View options">
            {toolbar.map((item) => (
              <button key={item.label} type="button" className="list-toolbar__item">
                <img src={alertsAsset(item.icon)} alt="" width={16} height={16} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
