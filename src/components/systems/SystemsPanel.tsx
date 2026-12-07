import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { statusLed, type Status } from '../../data/status';
import { alertsAsset } from '../alerts/icons';
import { asset as dashboardAsset } from '../dashboard/icons';
import { documentsAsset } from '../documents/icons';
import { StatusChip } from './DetailSections';
import { systemsAsset } from './icons';
import './Systems.css';

export type SystemItem = { id: string; name: string; status: Status };

type Sort = { by: 'unit' | 'value'; descending: boolean };

type SystemsPanelProps<T extends SystemItem> = {
  items: T[];
  /** Right-hand sort column, e.g. "BMS SOC" or "Alert state". */
  sortLabel: string;
  sortValue: (item: T) => number;
  defaultSort?: Sort;
  renderDetails: (item: T) => ReactNode;
  /** The expanded row shows a status chip (Heat Map) or keeps the LED indicator (Site Map). */
  openIndicator?: 'chip' | 'led';
  csv: { filename: string; header: string[]; row: (item: T) => (string | number)[] };
  expanded: string | null;
  onExpandedChange: (id: string | null) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
};

/** The right-hand "Systems" list: one accordion row per unit, sortable, downloadable as CSV, and collapsible. */
export function SystemsPanel<T extends SystemItem>({
  items,
  sortLabel,
  sortValue,
  defaultSort = { by: 'unit', descending: false },
  renderDetails,
  openIndicator = 'chip',
  csv,
  expanded,
  onExpandedChange,
  collapsed,
  onCollapsedChange,
}: SystemsPanelProps<T>) {
  const [sort, setSort] = useState<Sort>(defaultSort);

  const sorted = useMemo(() => {
    const list = [...items];
    // A stable sort keeps the unit order among equal values.
    if (sort.by === 'value') list.sort((a, b) => (sort.descending ? sortValue(b) - sortValue(a) : sortValue(a) - sortValue(b)));
    else if (sort.descending) list.reverse();
    return list;
  }, [items, sort, sortValue]);

  // Opening a row from elsewhere (the map) brings it into view.
  useEffect(() => {
    if (expanded) document.getElementById(`system-${expanded}`)?.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [expanded]);

  const toggleSort = (by: Sort['by']) =>
    setSort((s) => (s.by === by ? { by, descending: !s.descending } : { by, descending: by === 'value' }));

  const download = () => {
    const quote = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [csv.header, ...sorted.map(csv.row)].map((row) => row.map(quote).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = csv.filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (collapsed) {
    return (
      <aside className="systems systems--collapsed" aria-label="Systems">
        <button type="button" className="systems__icon-button" onClick={() => onCollapsedChange(false)} aria-label="Show systems" aria-expanded={false}>
          <img src={systemsAsset('collapse.svg')} alt="" width={20} height={20} />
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
              <img className="systems__collapse-icon" src={systemsAsset('collapse.svg')} alt="" width={20} height={20} />
            </button>
          </div>
        </div>
        <div className="systems__sort" role="group" aria-label="Sort systems">
          <button type="button" onClick={() => toggleSort('unit')} aria-pressed={sort.by === 'unit'}>
            Unit
            {sort.by === 'unit' && sort.descending && <SortArrow descending />}
          </button>
          <button type="button" onClick={() => toggleSort('value')} aria-pressed={sort.by === 'value'}>
            {sortLabel}
            <SortArrow descending={sort.by === 'value' ? sort.descending : true} />
          </button>
        </div>
      </header>

      <ul className="systems__list">
        {sorted.map((item) => {
          const open = expanded === item.id;
          const panelId = `system-${item.id}`;
          return (
            <li key={item.id} className={`systems__item${open ? ' is-open' : ''}`}>
              <button type="button" className="systems__row" aria-expanded={open} aria-controls={panelId} onClick={() => onExpandedChange(open ? null : item.id)}>
                <span className="systems__name">{item.name}</span>
                {open && openIndicator === 'chip' ? (
                  <StatusChip status={item.status} />
                ) : (
                  <img src={dashboardAsset(statusLed[item.status])} alt={item.status} width={32} height={8} />
                )}
                <img className="systems__chevron" src={dashboardAsset('chevron-right.svg')} alt="" width={20} height={20} />
              </button>
              {open && (
                <div id={panelId} className="systems__details">
                  {renderDetails(item)}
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
