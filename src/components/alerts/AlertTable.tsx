import type { DragEvent, KeyboardEvent } from 'react';
import type { Alert, Column, ColumnKey } from '../../data/alerts';
import { alertsAsset } from './icons';
import './AlertTable.css';

/** System ID, device logo and status columns stay pinned on the left. */
const FIXED_WIDTH = 179 + 60 + 100;

export type SortKey = 'system' | 'status' | ColumnKey;
export type SortState = { key: SortKey; dir: 'asc' | 'desc' } | null;

type AlertTableProps = {
  site: string;
  alerts: Alert[];
  columns: Column[];
  sort: SortState;
  onSort: (key: SortKey) => void;
  selectedId: string | null;
  onSelect: (alert: Alert) => void;
  dragging: ColumnKey | null;
  onDragStart: (key: ColumnKey) => void;
  onDragOver: (key: ColumnKey) => void;
  onDragEnd: () => void;
  onMoveColumn: (key: ColumnKey, offset: -1 | 1) => void;
};

function compare(a: Alert, b: Alert, key: SortKey) {
  return String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true });
}

function SortButton({ label, sortKey, sort, onSort }: { label: string[]; sortKey: SortKey; sort: SortState; onSort: (key: SortKey) => void }) {
  const active = sort?.key === sortKey;
  return (
    <button
      type="button"
      className={`alert-table__sort${label.length > 1 ? ' alert-table__sort--two-line' : ''}`}
      onClick={() => onSort(sortKey)}
    >
      <span>
        {label.map((line) => (
          <span key={line} className="alert-table__sort-line">{line}</span>
        ))}
      </span>
      <img
        className={`alert-table__arrow${active && sort?.dir === 'asc' ? ' is-asc' : ''}`}
        src={alertsAsset('sort-arrow.svg')}
        alt=""
        width={7}
        height={6}
      />
    </button>
  );
}

export function AlertTable(props: AlertTableProps) {
  const { site, alerts, columns, sort, onSort, selectedId, onSelect, dragging, onDragStart, onDragOver, onDragEnd, onMoveColumn } = props;

  const rows = sort
    ? [...alerts].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * compare(a, b, sort.key))
    : alerts;

  const ariaSort = (key: SortKey) => (sort?.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined);

  const handleDragOver = (event: DragEvent, key: ColumnKey) => {
    if (!dragging) return;
    event.preventDefault();
    if (key !== dragging) onDragOver(key);
  };

  const handleHandleKey = (event: KeyboardEvent, key: ColumnKey) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onMoveColumn(key, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      onMoveColumn(key, 1);
    }
  };

  return (
    <section className="alert-group" aria-label={`${site} alerts`}>
      <header className="alert-group__header">
        <h2 className="alert-group__title">{site}</h2>
        <span className="alert-group__count">{alerts.length} Alerts</span>
      </header>

      <div className="alert-table__scroll">
        <table className="alert-table" style={{ width: FIXED_WIDTH + columns.reduce((sum, c) => sum + c.width, 0) }}>
          <colgroup>
            <col style={{ width: 179 }} />
            <col style={{ width: 60 }} />
            <col style={{ width: 100 }} />
            {columns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="alert-table__fixed alert-table__fixed--system" aria-sort={ariaSort('system')}>
                <SortButton label={['System ID']} sortKey="system" sort={sort} onSort={onSort} />
              </th>
              <th className="alert-table__fixed alert-table__fixed--device alert-table__divider">
                <span className="visually-hidden">Device type</span>
              </th>
              <th className="alert-table__fixed alert-table__fixed--status alert-table__divider" aria-sort={ariaSort('status')}>
                <SortButton label={['Status']} sortKey="status" sort={sort} onSort={onSort} />
              </th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  aria-sort={ariaSort(column.key)}
                  className={`alert-table__movable${dragging === column.key ? ' is-dragging' : ''}`}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', column.key);
                    onDragStart(column.key);
                  }}
                  onDragOver={(event) => handleDragOver(event, column.key)}
                  onDrop={(event) => event.preventDefault()}
                  onDragEnd={onDragEnd}
                >
                  <div className="alert-table__head">
                    <SortButton label={column.label} sortKey={column.key} sort={sort} onSort={onSort} />
                    <button
                      type="button"
                      className="alert-table__handle"
                      aria-label={`Move ${column.label.join(' ')} column. Use the left and right arrow keys.`}
                      onKeyDown={(event) => handleHandleKey(event, column.key)}
                    >
                      <img src={alertsAsset('drag-handle.svg')} alt="" width={20} height={20} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((alert) => {
              const selected = alert.id === selectedId;
              return (
                <tr key={alert.id} className={selected ? 'is-selected' : undefined} onClick={() => onSelect(alert)}>
                  <th scope="row" className="alert-table__fixed alert-table__fixed--system">
                    <button
                      type="button"
                      className="alert-table__system"
                      aria-pressed={selected}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelect(alert);
                      }}
                    >
                      {alert.system}
                    </button>
                  </th>
                  <td className="alert-table__fixed alert-table__fixed--device alert-table__divider">
                    {alert.device === 'inverter' ? (
                      <img className="alert-table__device" src={alertsAsset('logo-inverter.png')} alt="Inverter" width={24} height={16} />
                    ) : (
                      <img className="alert-table__device" src={alertsAsset('logo-battery.png')} alt="Battery" width={24} height={16} />
                    )}
                  </td>
                  <td className="alert-table__fixed alert-table__fixed--status alert-table__divider">
                    <span className={`severity severity--${alert.status.toLowerCase()}`}>{alert.status}</span>
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`${column.muted ? 'alert-table__muted' : ''}${dragging === column.key ? ' is-dragging' : ''}`}
                    >
                      {alert[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
