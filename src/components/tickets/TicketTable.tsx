import type { Ticket, TicketColumnKey } from '../../data/tickets';
import { DONE_COLUMN_WIDTH, priorities, ticketColumns, ticketStates } from '../../data/tickets';
import { alertsAsset } from '../alerts/icons';
import { ticketsAsset } from './icons';
import '../alerts/AlertTable.css';
import './TicketTable.css';

export type TicketSortKey = 'done' | TicketColumnKey;
export type TicketSort = { key: TicketSortKey; dir: 'asc' | 'desc' } | null;

const TABLE_WIDTH = DONE_COLUMN_WIDTH + ticketColumns.reduce((sum, c) => sum + c.width, 0);

// Priority (Urgent highest) and state (workflow order) sort by meaning, not alphabetically.
function rank(ticket: Ticket, key: TicketSortKey): string | number {
  if (key === 'done') return ticket.done ? 1 : 0;
  if (key === 'priority') return priorities.length - priorities.indexOf(ticket.priority);
  if (key === 'state') return ticketStates.indexOf(ticket.state);
  return ticket[key];
}

function compare(a: Ticket, b: Ticket, key: TicketSortKey) {
  const x = rank(a, key);
  const y = rank(b, key);
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  return String(x).localeCompare(String(y), undefined, { numeric: true });
}

export function sortTickets(tickets: Ticket[], sort: TicketSort) {
  if (!sort) return tickets;
  return [...tickets].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * compare(a, b, sort.key));
}

function Tag({ kind, value }: { kind: 'priority' | 'state'; value: string }) {
  return <span className={`ticket-tag ticket-tag--${kind}-${value.toLowerCase().replace(/\s+/g, '-')}`}>{value}</span>;
}

type TicketTableProps = {
  site: string;
  tickets: Ticket[];
  sort: TicketSort;
  onSort: (key: TicketSortKey) => void;
  selectedId: string | null;
  onSelect: (ticket: Ticket) => void;
  onToggleDone: (ticket: Ticket) => void;
  onAdd: () => void;
};

export function TicketTable({ site, tickets, sort, onSort, selectedId, onSelect, onToggleDone, onAdd }: TicketTableProps) {
  const rows = sortTickets(tickets, sort);
  const ariaSort = (key: TicketSortKey) => (sort?.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined);

  const sortButton = (key: TicketSortKey, label: string) => (
    <button type="button" className="alert-table__sort" onClick={() => onSort(key)}>
      <span>{label}</span>
      <img
        className={`alert-table__arrow${sort?.key === key && sort.dir === 'asc' ? ' is-asc' : ''}`}
        src={alertsAsset('sort-arrow.svg')}
        alt=""
        width={7}
        height={6}
      />
    </button>
  );

  return (
    <section className="alert-group ticket-group" aria-label={`${site} tickets`}>
      <header className="alert-group__header">
        <div className="ticket-group__title">
          <h2 className="alert-group__title">{site}</h2>
          <button type="button" className="ticket-group__add" onClick={onAdd} aria-label={`Add ticket to ${site}`}>
            <img src={ticketsAsset('add.svg')} alt="" width={12} height={12} />
          </button>
        </div>
        <span className="ticket-group__count">
          {tickets.length} {tickets.length === 1 ? 'Ticket' : 'Tickets'}
        </span>
      </header>

      <div className="alert-table__scroll">
        <table className="alert-table ticket-table" style={{ width: TABLE_WIDTH }}>
          <colgroup>
            <col style={{ width: DONE_COLUMN_WIDTH }} />
            {ticketColumns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th aria-sort={ariaSort('done')}>{sortButton('done', 'Done')}</th>
              {ticketColumns.map((c) => (
                <th key={c.key} aria-sort={ariaSort(c.key)} className={c.key === 'priority' ? 'alert-table__divider' : undefined}>
                  {sortButton(c.key, c.label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((ticket) => {
              const selected = ticket.id === selectedId;
              return (
                <tr key={ticket.id} className={selected ? 'is-selected' : undefined} onClick={() => onSelect(ticket)}>
                  <td>
                    <input
                      type="checkbox"
                      className="ticket-checkbox"
                      checked={ticket.done}
                      onClick={(event) => event.stopPropagation()}
                      onChange={() => onToggleDone(ticket)}
                      aria-label={`Mark "${ticket.header}" as done`}
                    />
                  </td>
                  <th scope="row">
                    <button
                      type="button"
                      className="ticket-table__open"
                      aria-pressed={selected}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelect(ticket);
                      }}
                    >
                      {ticket.header}
                    </button>
                  </th>
                  <td className="ticket-table__center alert-table__divider">
                    <Tag kind="priority" value={ticket.priority} />
                  </td>
                  <td className="ticket-table__center">
                    <Tag kind="state" value={ticket.state} />
                  </td>
                  <td>{ticket.type}</td>
                  <td>{ticket.system}</td>
                  <td>{ticket.dueDate}</td>
                  <td>{ticket.eventStart}</td>
                  <td>{ticket.assignee}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
