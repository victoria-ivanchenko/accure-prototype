import { useMemo, useState } from 'react';
import { formatDate } from '../../data/analytics';
import { formatPercent, socOffset, units, type Status } from '../../data/heatmap';
import { alertsAsset } from '../alerts/icons';
import { asset as dashboardAsset } from '../dashboard/icons';
import { documentsAsset } from '../documents/icons';
import { heatmapAsset } from './icons';
import { StatusChip, UnitDetails } from './UnitDetails';

const led: Record<Status, string> = { Normal: 'led-green.svg', Warning: 'led-yellow.svg', Critical: 'led-red.svg' };

type Sort = { by: 'unit' | 'soc'; descending: boolean };

type SystemsPanelProps = {
  /** Status of each unit in the week of the top bar date. */
  statuses: Status[];
  date: Date;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
};

/** The right-hand "Systems" list: one accordion row per unit, sortable by unit or BMS SOC, downloadable as CSV. */
export function SystemsPanel({ statuses, date, collapsed, onCollapsedChange }: SystemsPanelProps) {
  const [sort, setSort] = useState<Sort>({ by: 'unit', descending: false });
  const [expanded, setExpanded] = useState<number | null>(null);

  const sorted = useMemo(() => {
    const list = [...units];
    if (sort.by === 'soc') list.sort((a, b) => a.bmsSoc - b.bmsSoc);
    if (sort.descending) list.reverse();
    return list;
  }, [sort]);

  const toggleSort = (by: Sort['by']) =>
    setSort((s) => (s.by === by ? { by, descending: !s.descending } : { by, descending: by === 'soc' }));

  const download = () => {
    const header = ['Unit', 'Name', `Status (${formatDate(date)})`, 'Accure SOC', 'BMS SOC', 'SOC Offset', 'Log entries', ...units[0].specs.map(([label]) => label)];
    const lines = sorted.map((u) =>
      [u.code, u.name, statuses[u.index], formatPercent(u.accureSoc), formatPercent(u.bmsSoc), formatPercent(socOffset(u), true), u.logs, ...u.specs.map(([, v]) => v)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    );
    const url = URL.createObjectURL(new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `systems-${date.toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (collapsed) {
    return (
      <aside className="systems systems--collapsed" aria-label="Systems">
        <button type="button" className="systems__icon-button" onClick={() => onCollapsedChange(false)} aria-label="Show systems" aria-expanded={false}>
          <img src={heatmapAsset('collapse.svg')} alt="" width={20} height={20} />
        </button>
      </aside>
    );
  }

  return (
    <aside className="systems" aria-labelledby="systems-title">
      <header className="systems__head">
        <div className="systems__title-row">
          <h2 id="systems-title">Systems</h2>
          <div className="systems__actions">
            <button type="button" className="systems__icon-button" onClick={download} aria-label="Download systems as CSV">
              <img src={documentsAsset('download.svg')} alt="" width={20} height={20} />
            </button>
            <button type="button" className="systems__icon-button" onClick={() => onCollapsedChange(true)} aria-label="Hide systems" aria-expanded>
              <img className="systems__collapse-icon" src={heatmapAsset('collapse.svg')} alt="" width={20} height={20} />
            </button>
          </div>
        </div>
        <div className="systems__sort" role="group" aria-label="Sort systems">
          <button type="button" onClick={() => toggleSort('unit')} aria-pressed={sort.by === 'unit'}>
            Unit
            {sort.by === 'unit' && sort.descending && <SortArrow descending />}
          </button>
          <button type="button" onClick={() => toggleSort('soc')} aria-pressed={sort.by === 'soc'}>
            BMS SOC
            <SortArrow descending={sort.by === 'soc' ? sort.descending : true} />
          </button>
        </div>
      </header>

      <ul className="systems__list">
        {sorted.map((unit) => {
          const open = expanded === unit.index;
          const status = statuses[unit.index];
          const panelId = `system-${unit.index}`;
          return (
            <li key={unit.code} className={`systems__item${open ? ' is-open' : ''}`}>
              <button type="button" className="systems__row" aria-expanded={open} aria-controls={panelId} onClick={() => setExpanded(open ? null : unit.index)}>
                <span className="systems__name">{unit.name}</span>
                {open ? (
                  <StatusChip status={status} />
                ) : (
                  <img src={dashboardAsset(led[status])} alt={status} width={32} height={8} />
                )}
                <img className="systems__chevron" src={dashboardAsset('chevron-right.svg')} alt="" width={20} height={20} />
              </button>
              {open && (
                <div id={panelId} className="systems__details">
                  <UnitDetails unit={unit} status={status} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function SortArrow({ descending }: { descending: boolean }) {
  return (
    <img
      className={`systems__sort-arrow${descending ? ' is-descending' : ''}`}
      src={alertsAsset('sort-arrow.svg')}
      alt={descending ? '(descending)' : '(ascending)'}
      width={7}
      height={6}
    />
  );
}
