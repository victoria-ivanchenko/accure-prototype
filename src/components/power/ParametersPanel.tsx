import { useState } from 'react';
import { channels, isBlocked, otherParameterGroups, type Channel, type ParameterRow } from '../../data/power';
import { explorerAsset } from '../explorer/icons';
import { powerIcon } from './icons';
import './ParametersPanel.css';

type ParametersPanelProps = {
  rows: ParameterRow[];
  onRowsChange: (rows: ParameterRow[]) => void;
  /** A blocked row was clicked: its unit has no free axis. */
  onBlocked: (row: ParameterRow) => void;
  onClose: () => void;
};

const sortChannels = (list: Channel[]) => [...list].sort((a, b) => a - b);

/** The Parameters panel: pick parameters and systems (1, 2, 3, All) to plot. */
export function ParametersPanel({ rows, onRowsChange, onBlocked, onClose }: ParametersPanelProps) {
  const [query, setQuery] = useState('');
  const [groupOpen, setGroupOpen] = useState(true);
  const [voltageOpen, setVoltageOpen] = useState(true);

  const children = rows.filter((r) => r.level === 'child');
  const plotted = rows.filter((r) => r.level !== 'parent');
  const selectedCount = plotted.reduce((sum, row) => sum + row.selected.length, 0);
  const totalCount = plotted.length * channels.length;

  const update = (ids: string[], change: (row: ParameterRow) => Channel[]) =>
    onRowsChange(rows.map((row) => (ids.includes(row.id) ? { ...row, selected: sortChannels(change(row)) } : row)));

  // The Voltage row's chips act on all its statistics.
  const selectedOf = (row: ParameterRow) =>
    row.level === 'parent' ? channels.filter((c) => children.every((child) => child.selected.includes(c))) : row.selected;
  const targets = (row: ParameterRow) => (row.level === 'parent' ? children.map((c) => c.id) : [row.id]);

  const toggleChannel = (row: ParameterRow, channel: Channel) => {
    if (isBlocked(row, rows)) return onBlocked(row);
    const on = selectedOf(row).includes(channel);
    update(targets(row), (r) => (on ? r.selected.filter((c) => c !== channel) : [...new Set([...r.selected, channel])]));
  };

  const toggleAll = (row: ParameterRow) => {
    if (isBlocked(row, rows)) return onBlocked(row);
    const all = selectedOf(row).length === channels.length;
    update(targets(row), () => (all ? [] : [...channels]));
  };

  const q = query.trim().toLowerCase();
  const matches = (row: ParameterRow) => !q || row.label.toLowerCase().includes(q);
  const visibleRows = rows.filter((row) => {
    if (row.level === 'child') return voltageOpen && (matches(row) || (q !== '' && 'voltage (v)'.includes(q)));
    if (row.level === 'parent') return matches(row) || children.some(matches);
    return matches(row);
  });
  const visibleGroups = otherParameterGroups.filter((g) => !q || g.name.toLowerCase().includes(q));

  return (
    <section className="params" aria-labelledby="params-title">
      <header className="params__header">
        <h2 className="params__title" id="params-title">
          Parameters ({selectedCount})
        </h2>
        <button type="button" className="power-icon-button" onClick={onClose} aria-label="Close parameters">
          <img src={powerIcon('x')} alt="" width={20} height={20} />
        </button>
      </header>

      <div className="params__content">
        <label className="power-search">
          <img src={powerIcon('search')} alt="" width={20} height={20} />
          <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search parameters" />
          {query && (
            <button type="button" className="power-icon-button" onClick={() => setQuery('')} aria-label="Clear search">
              <img src={powerIcon('search-clear')} alt="" width={20} height={20} />
            </button>
          )}
        </label>

        <div className="params__list">
          <div className="params__group params__group--open">
            <button
              type="button"
              className="params__group-head"
              onClick={() => setGroupOpen((open) => !open)}
              aria-expanded={groupOpen}
              aria-controls="params-electrician"
            >
              <span className="params__group-name">Electrician</span>
              <span className="params__group-meta">
                <span className="params__group-count">
                  {selectedCount}/{totalCount}
                </span>
                <img className={groupOpen ? undefined : 'is-collapsed'} src={powerIcon('param-chevron')} alt="" width={20} height={20} />
              </span>
            </button>

            {groupOpen && (
              <ul className="params__rows" id="params-electrician">
                {visibleRows.map((row, index) => {
                  const blocked = isBlocked(row, rows);
                  const selected = selectedOf(row);
                  return (
                    <li
                      key={row.id}
                      className={`params__row params__row--${row.level}${index % 2 ? ' is-striped' : ''}${blocked ? ' is-blocked' : ''}`}
                      title={blocked ? 'No free axis: deselect a parameter with another unit first' : undefined}
                    >
                      {row.id === 'minimum' && selected.length > 0 && (
                        <img className="params__line-style" src={explorerAsset('dashed-marker.svg')} alt="Dashed line" width={14} height={8} />
                      )}
                      {row.level === 'parent' ? (
                        <button
                          type="button"
                          className="params__row-toggle"
                          onClick={() => setVoltageOpen((open) => !open)}
                          aria-expanded={voltageOpen}
                        >
                          <img className={voltageOpen ? undefined : 'is-collapsed'} src={powerIcon('param-chevron')} alt="" width={20} height={20} />
                          <span className="params__row-label">{row.label}</span>
                        </button>
                      ) : (
                        <span className="params__row-label">
                          {row.label}
                          {row.note && <span className="params__row-note">{row.note}</span>}
                        </span>
                      )}
                      <div className="params__chips" role="group" aria-label={`${row.label} systems`}>
                        {channels.map((channel) => (
                          <button
                            key={channel}
                            type="button"
                            className="params__chip"
                            aria-pressed={selected.includes(channel)}
                            aria-disabled={blocked || undefined}
                            aria-label={`${row.label}, system ${channel}`}
                            onClick={() => toggleChannel(row, channel)}
                          >
                            {channel}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="params__chip"
                          aria-pressed={selected.length === channels.length}
                          aria-disabled={blocked || undefined}
                          aria-label={`${row.label}, all systems`}
                          onClick={() => toggleAll(row)}
                        >
                          All
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {visibleGroups.map((group) => (
            <div key={group.id} className="params__group-head params__group-head--closed">
              <span className="params__group-name">{group.name}</span>
              <span className="params__group-meta">
                <span className="params__group-count">{group.count}</span>
                <img src={powerIcon('group-chevron')} alt="" width={20} height={20} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
