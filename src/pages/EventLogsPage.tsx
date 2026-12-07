import { useEffect, useMemo, useState } from 'react';
import { eventColumns, eventLogs, toCsv, type EventCategory, type EventColumnKey, type EventLog } from '../data/events';
import { ListTopBar } from '../components/ListTopBar';
import { FilterMenu } from '../components/events/FilterMenu';
import { EventDetails } from '../components/events/EventDetails';
import { eventsAsset } from '../components/events/icons';
import { alertsAsset } from '../components/alerts/icons';
import './EventLogsPage.css';

type Sort = { key: EventColumnKey; dir: 'asc' | 'desc' } | null;

const PAGE_SIZES = [10, 25, 50];

function compare(a: EventLog, b: EventLog, key: EventColumnKey) {
  const x = a[key];
  const y = b[key];
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  return String(x).localeCompare(String(y), undefined, { numeric: true });
}

function downloadCsv(events: EventLog[]) {
  const url = URL.createObjectURL(new Blob([toCsv(events)], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'event-logs.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export function EventLogsPage() {
  // The design opens with one filter applied (PCS).
  const [categories, setCategories] = useState<Set<EventCategory>>(() => new Set(['PCS']));
  const [sort, setSort] = useState<Sort>(null);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Set<string>>(() => new Set());
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const rows = categories.size ? eventLogs.filter((e) => categories.has(e.category)) : eventLogs;
    return sort ? [...rows].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * compare(a, b, sort.key)) : rows;
  }, [categories, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);
  const selected = eventLogs.find((e) => e.id === selectedId) ?? null;

  // Back to the first page whenever the result set changes shape.
  useEffect(() => setPage(1), [categories, pageSize, sort]);

  useEffect(() => {
    if (!refreshing) return;
    const timer = window.setTimeout(() => setRefreshing(false), 800);
    return () => window.clearTimeout(timer);
  }, [refreshing]);

  // Clicking a header cycles descending → ascending → unsorted.
  const handleSort = (key: EventColumnKey) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'desc' } : s.dir === 'desc' ? { key, dir: 'asc' } : null));

  const ariaSort = (key: EventColumnKey) => (sort?.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined);

  return (
    <div className={`events${selected ? ' events--panel-open' : ''}`}>
      <ListTopBar
        title="Event Logs"
        actions={
          <div className="event-bar__actions">
            <FilterMenu selected={categories} onChange={setCategories} />
            <button type="button" className="event-bar__button">
              <img src={eventsAsset('calendar.svg')} alt="" width={16} height={16} />
              <span className="event-bar__date">
                Nov 9, 2025<span>Until Today</span>
              </span>
            </button>
            <button type="button" className="event-bar__button event-bar__button--primary" onClick={() => downloadCsv(filtered)}>
              <img src={eventsAsset('upload.svg')} alt="" width={16} height={16} />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      <main className="events__main" aria-label="Event logs">
        <div className="events__scroll">
          <table className="event-table">
            <colgroup>
              {eventColumns.map((c) => (
                <col key={c.key} style={{ width: c.width }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {eventColumns.map((c) => (
                  <th key={c.key} aria-sort={ariaSort(c.key)}>
                    <button type="button" className="event-table__sort" onClick={() => handleSort(c.key)}>
                      {c.label}
                      <img
                        className={sort?.key === c.key && sort.dir === 'asc' ? 'is-asc' : undefined}
                        src={alertsAsset('sort-arrow.svg')}
                        alt=""
                        width={7}
                        height={6}
                      />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((event) => {
                const isSelected = event.id === selectedId;
                return (
                  <tr
                    key={event.id}
                    className={isSelected ? 'is-selected' : undefined}
                    onClick={() => setSelectedId(isSelected ? null : event.id)}
                  >
                    {eventColumns.map((c, i) => {
                      const value = c.format ? c.format(event) : event[c.key];
                      // The description opens the details panel for keyboard users.
                      if (c.key === 'description') {
                        return (
                          <td key={c.key}>
                            <button
                              type="button"
                              className="event-table__open"
                              aria-pressed={isSelected}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(isSelected ? null : event.id);
                              }}
                            >
                              {value}
                            </button>
                          </td>
                        );
                      }
                      return i === 0 ? (
                        <th key={c.key} scope="row">
                          {value}
                        </th>
                      ) : (
                        <td key={c.key}>{value}</td>
                      );
                    })}
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr className="event-table__empty">
                  <td colSpan={eventColumns.length}>No events match the current filter.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="events__footer">
          <label className="events__page-size">
            <span>Rows per page</span>
            <span className="events__select">
              <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                {PAGE_SIZES.map((size) => (
                  <option key={size}>{size}</option>
                ))}
              </select>
              <img src={eventsAsset('rows-chevron.svg')} alt="" width={16} height={16} />
            </span>
          </label>

          <nav className="pagination" aria-label="Pages">
            <button type="button" className="pagination__link" onClick={() => setPage(current - 1)} disabled={current === 1}>
              <img src={eventsAsset('chevron-left.svg')} alt="" width={16} height={16} />
              Previous
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`pagination__item${n === current ? ' is-current' : ''}`}
                onClick={() => setPage(n)}
                aria-current={n === current ? 'page' : undefined}
                aria-label={`Page ${n}`}
              >
                {n}
              </button>
            ))}
            <button type="button" className="pagination__link" onClick={() => setPage(current + 1)} disabled={current === pageCount}>
              Next
              <img src={eventsAsset('chevron-right.svg')} alt="" width={16} height={16} />
            </button>
          </nav>

          <div className="events__refresh">
            <button
              type="button"
              className={`events__refresh-button${refreshing ? ' is-spinning' : ''}`}
              onClick={() => setRefreshing(true)}
              aria-label="Refresh now"
            >
              <img src={eventsAsset('refresh.svg')} alt="" width={16} height={16} />
            </button>
            <span>Updates every 5 minutes</span>
          </div>
        </footer>
      </main>

      {selected ? (
        <div className="events__panel">
          <EventDetails
            key={selected.id}
            event={selected}
            onClose={() => setSelectedId(null)}
            ticketCreated={tickets.has(selected.id)}
            onCreateTicket={() => setTickets((t) => new Set(t).add(selected.id))}
          />
        </div>
      ) : (
        <button type="button" className="events__assistant" aria-label="Open assistant">
          <img src={eventsAsset('assistant.svg')} alt="" width={28} height={24.5} />
        </button>
      )}
    </div>
  );
}
