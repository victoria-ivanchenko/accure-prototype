import { useMemo, useState } from 'react';
import { sites, type Site, type Status } from '../../data/power';
import { powerIcon } from './icons';
import { Checkbox } from './Checkbox';
import './NavigationPanel.css';

type NavigationPanelProps = {
  pinned: boolean;
  /** When the parameters panel sits below, the tree keeps its popover height. */
  short: boolean;
  selected: Set<string>;
  onSelectedChange: (next: Set<string>) => void;
  /** Leave out where there is no column to dock the tree in: the pin button is then hidden. */
  onTogglePin?: () => void;
  onClose: () => void;
};

const statusIcon: Record<Status, { src: string; label: string }> = {
  ok: { src: 'status-ok', label: 'OK' },
  warning: { src: 'status-warning', label: 'Warning' },
};

function StatusIcon({ status }: { status: Status }) {
  return <img src={powerIcon(statusIcon[status].src)} alt={statusIcon[status].label} width={14} height={14} />;
}

/** Tri-state for a group of ids: all, some or none selected. */
function stateOf(ids: string[], selected: Set<string>) {
  const count = ids.filter((id) => selected.has(id)).length;
  return { checked: count > 0 && count === ids.length, indeterminate: count > 0 && count < ids.length };
}

export function NavigationPanel({ pinned, short, selected, onSelectedChange, onTogglePin, onClose }: NavigationPanelProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['site-a']));

  const q = query.trim().toLowerCase();
  const visibleSites = useMemo(() => {
    if (!q) return sites;
    return sites
      .map((site): Site | null => {
        if (site.name.toLowerCase().includes(q)) return site;
        const containers = site.containers.filter((c) => c.name.toLowerCase().includes(q));
        return containers.length ? { ...site, containers } : null;
      })
      .filter((site): site is Site => site !== null);
  }, [q]);

  const allIds = sites.flatMap((s) => s.containers.map((c) => c.id));

  const setMany = (ids: string[], on: boolean) => {
    const next = new Set(selected);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    onSelectedChange(next);
  };

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const all = stateOf(allIds, selected);

  return (
    <section
      className={`nav-panel${pinned ? ' nav-panel--pinned' : ''}${short ? ' nav-panel--short' : ''}`}
      aria-label="Navigation"
      role={pinned ? undefined : 'dialog'}
    >
      <header className="nav-panel__header">
        <h2 className="nav-panel__title">Navigation</h2>
        <div className="nav-panel__actions">
{onTogglePin && (
          <button
            type="button"
            className="power-icon-button nav-panel__pin"
            onClick={onTogglePin}
            aria-pressed={pinned}
            aria-label={pinned ? 'Unpin navigation' : 'Pin navigation'}
          >
            <img src={powerIcon(pinned ? 'pin-filled' : 'pin')} alt="" width={16} height={16} />
          </button>
          )}
          <button type="button" className="power-icon-button" onClick={onClose} aria-label="Close navigation">
            <img src={powerIcon('x')} alt="" width={20} height={20} />
          </button>
        </div>
      </header>

      <div className="nav-panel__body">
        <label className="power-search">
          <img src={powerIcon('search')} alt="" width={20} height={20} />
          <input
            type="search"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search sites and containers"
          />
          {query && (
            <button type="button" className="power-icon-button" onClick={() => setQuery('')} aria-label="Clear search">
              <img src={powerIcon('search-clear')} alt="" width={20} height={20} />
            </button>
          )}
        </label>

        <div className="nav-tree">
          <div className="nav-tree__row nav-tree__row--all">
            <span className="nav-tree__label">Select All</span>
            <Checkbox
              checked={all.checked}
              indeterminate={all.indeterminate}
              onChange={(on) => setMany(allIds, on)}
              label="Select all containers"
            />
          </div>

          <ul className="nav-tree__sites">
            {visibleSites.map((site) => {
              const ids = site.containers.map((c) => c.id);
              const state = stateOf(ids, selected);
              const open = q ? true : expanded.has(site.id);
              const groupId = `${site.id}-containers`;
              return (
                <li key={site.id}>
                  <div className="nav-tree__row">
                    <div className="nav-tree__item">
                      <button
                        type="button"
                        className="power-icon-button nav-tree__toggle"
                        onClick={() => toggleExpanded(site.id)}
                        aria-expanded={open}
                        aria-controls={groupId}
                        aria-label={`${open ? 'Collapse' : 'Expand'} ${site.name}`}
                      >
                        <img src={powerIcon(open ? 'tree-chevron-open' : 'tree-chevron-right')} alt="" width={12} height={12} />
                      </button>
                      <StatusIcon status={site.status} />
                      <span className="nav-tree__label">{site.name}</span>
                    </div>
                    <Checkbox
                      checked={state.checked}
                      indeterminate={state.indeterminate}
                      onChange={(on) => setMany(ids, on)}
                      label={`Select all containers in ${site.name}`}
                    />
                  </div>

                  {open && (
                    <ul className="nav-tree__containers" id={groupId}>
                      {site.containers.map((container) => (
                        <li key={container.id} className="nav-tree__row nav-tree__row--child">
                          <div className="nav-tree__item">
                            <span className="nav-tree__toggle" aria-hidden="true">
                              <img src={powerIcon('tree-chevron-right')} alt="" width={12} height={12} />
                            </span>
                            <StatusIcon status={container.status} />
                            <span className="nav-tree__label">{container.name}</span>
                          </div>
                          <Checkbox
                            checked={selected.has(container.id)}
                            onChange={(on) => setMany([container.id], on)}
                            label={`${site.name} ${container.name}`}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          {visibleSites.length === 0 && <p className="nav-tree__empty">No sites or containers match “{query}”.</p>}
        </div>
      </div>
    </section>
  );
}
