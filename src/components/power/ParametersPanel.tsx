import { useState } from 'react';
import { channels, electricianRows, otherParameterGroups, type Channel, type ParameterRow } from '../../data/power';
import { powerIcon } from './icons';
import './ParametersPanel.css';

type ParametersPanelProps = { onClose: () => void };

export function ParametersPanel({ onClose }: ParametersPanelProps) {
  const [rows, setRows] = useState<ParameterRow[]>(electricianRows);
  const [query, setQuery] = useState('');
  const [groupOpen, setGroupOpen] = useState(true);
  const [voltageOpen, setVoltageOpen] = useState(true);

  const selectedCount = rows.reduce((sum, row) => sum + row.selected.length, 0);

  const setSelected = (id: string, selected: Channel[]) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, selected } : row)));

  const toggleChannel = (row: ParameterRow, channel: Channel) =>
    setSelected(
      row.id,
      row.selected.includes(channel) ? row.selected.filter((c) => c !== channel) : [...row.selected, channel].sort(),
    );

  const q = query.trim().toLowerCase();
  const matches = (row: ParameterRow) => !q || row.label.toLowerCase().includes(q);
  const visibleRows = rows.filter((row) => {
    if (row.level === 'child') return voltageOpen && (matches(row) || (q !== '' && 'voltage (v)'.includes(q)));
    if (row.level === 'parent') return matches(row) || rows.some((r) => r.level === 'child' && matches(r));
    return matches(row);
  });
  const visibleGroups = otherParameterGroups.filter((g) => !q || g.name.toLowerCase().includes(q));

  return (
    <section className="params" aria-labelledby="params-title">
      <header className="params__header">
        <h2 className="params__title" id="params-title">Parameters ({selectedCount})</h2>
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
                <span className="params__group-count">2/15</span>
                <img className={groupOpen ? undefined : 'is-collapsed'} src={powerIcon('param-chevron')} alt="" width={20} height={20} />
              </span>
            </button>

            {groupOpen && (
              <ul className="params__rows" id="params-electrician">
                {visibleRows.map((row, index) => (
                  <li key={row.id} className={`params__row params__row--${row.level}${index % 2 ? ' is-striped' : ''}`}>
                    {row.level === 'parent' ? (
                      <button
                        type="button"
                        className="params__row-toggle"
                        onClick={() => setVoltageOpen((open) => !open)}
                        aria-expanded={voltageOpen}
                      >
                        <img className={voltageOpen ? undefined : 'is-collapsed'} src={powerIcon('param-chevron')} alt="" width={20} height={20} />
                        <span className="params__row-label params__row-label--wrap">{row.label}</span>
                      </button>
                    ) : (
                      <span className="params__row-label">{row.label}</span>
                    )}
                    <div className="params__chips" role="group" aria-label={`${row.label} channels`}>
                      {channels.map((channel) => (
                        <button
                          key={channel}
                          type="button"
                          className="params__chip"
                          aria-pressed={row.selected.includes(channel)}
                          onClick={() => toggleChannel(row, channel)}
                        >
                          {channel}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="params__chip"
                        aria-pressed={row.selected.length === channels.length}
                        aria-label={`All ${row.label} channels`}
                        onClick={() => setSelected(row.id, row.selected.length === channels.length ? [] : [...channels])}
                      >
                        All
                      </button>
                    </div>
                  </li>
                ))}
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
