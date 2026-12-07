import { useState } from 'react';
import { initialTickets, newTicket, ticketSites, type Ticket } from '../data/tickets';
import { ListTopBar } from '../components/ListTopBar';
import { TicketTable, type TicketSort, type TicketSortKey } from '../components/tickets/TicketTable';
import { TicketDetails } from '../components/tickets/TicketDetails';
import './AlertsPage.css';

export function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [sort, setSort] = useState<TicketSort>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [serviceTickets, setServiceTickets] = useState<Set<string>>(() => new Set());

  const selected = tickets.find((t) => t.id === selectedId) ?? null;

  const update = (id: string, patch: Partial<Ticket>) =>
    setTickets((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  // Clicking a header cycles descending → ascending → unsorted.
  const handleSort = (key: TicketSortKey) =>
    setSort((current) => {
      if (current?.key !== key) return { key, dir: 'desc' };
      if (current.dir === 'desc') return { key, dir: 'asc' };
      return null;
    });

  const addTicket = (site: string) => {
    const ticket = newTicket(site);
    setTickets((all) => [...all, ticket]);
    setSelectedId(ticket.id);
  };

  const createServiceTicket = (ticket: Ticket) => {
    update(ticket.id, {
      type: 'SMA Service',
      assignee: ticket.assignee === 'Unassigned' || ticket.assignee === '--' ? 'SMA Service Technician' : ticket.assignee,
    });
    setServiceTickets((ids) => new Set(ids).add(ticket.id));
  };

  return (
    <div className="alerts">
      <ListTopBar title="Tickets" />

      <div className="alerts__body">
        <main className="alerts__tables" aria-label="Tickets by site">
          {ticketSites.map((site) => (
            <TicketTable
              key={site}
              site={site}
              tickets={tickets.filter((t) => t.site === site)}
              sort={sort}
              onSort={handleSort}
              selectedId={selectedId}
              onSelect={(t) => setSelectedId((id) => (id === t.id ? null : t.id))}
              onToggleDone={(t) => update(t.id, { done: !t.done })}
              onAdd={() => addTicket(site)}
            />
          ))}
        </main>

        {selected && (
          <div className="alerts__panel">
            <TicketDetails
              key={selected.id}
              ticket={selected}
              onChange={(patch) => update(selected.id, patch)}
              onClose={() => setSelectedId(null)}
              serviceTicketCreated={serviceTickets.has(selected.id)}
              onCreateServiceTicket={() => createServiceTicket(selected)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
