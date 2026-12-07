import { useState } from 'react';
import { alertGroups, defaultColumns, type Alert, type ColumnKey } from '../data/alerts';
import { ListTopBar } from '../components/ListTopBar';
import { AlertTable, type SortKey, type SortState } from '../components/alerts/AlertTable';
import { AlertOverview } from '../components/alerts/AlertOverview';
import './AlertsPage.css';

export function AlertsPage() {
  const [columns, setColumns] = useState(defaultColumns);
  const [sort, setSort] = useState<SortState>(null);
  const [dragging, setDragging] = useState<ColumnKey | null>(null);
  const [selected, setSelected] = useState<Alert | null>(null);
  const [tickets, setTickets] = useState<Set<string>>(() => new Set());

  // Clicking a header cycles descending → ascending → unsorted.
  const handleSort = (key: SortKey) =>
    setSort((current) => {
      if (current?.key !== key) return { key, dir: 'desc' };
      if (current.dir === 'desc') return { key, dir: 'asc' };
      return null;
    });

  // While dragging, the dragged column takes the place of the one under the pointer.
  const handleDragOver = (target: ColumnKey) => {
    if (!dragging) return;
    setColumns((cols) => {
      const from = cols.findIndex((c) => c.key === dragging);
      const to = cols.findIndex((c) => c.key === target);
      if (from < 0 || to < 0 || from === to) return cols;
      const next = [...cols];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const moveColumn = (key: ColumnKey, offset: -1 | 1) =>
    setColumns((cols) => {
      const from = cols.findIndex((c) => c.key === key);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= cols.length) return cols;
      const next = [...cols];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });

  const toggleSelected = (alert: Alert) => setSelected((current) => (current?.id === alert.id ? null : alert));

  return (
    <div className="alerts">
      <ListTopBar title="Alerts" />

      <div className="alerts__body">
        <main className="alerts__tables" aria-label="Alerts by site">
          {alertGroups.map((group) => (
            <AlertTable
              key={group.site}
              site={group.site}
              alerts={group.alerts}
              columns={columns}
              sort={sort}
              onSort={handleSort}
              selectedId={selected?.id ?? null}
              onSelect={toggleSelected}
              dragging={dragging}
              onDragStart={setDragging}
              onDragOver={handleDragOver}
              onDragEnd={() => setDragging(null)}
              onMoveColumn={moveColumn}
            />
          ))}
        </main>

        {selected && (
          <div className="alerts__panel">
            <AlertOverview
              key={selected.id}
              alert={selected}
              onClose={() => setSelected(null)}
              ticketCreated={tickets.has(selected.id)}
              onCreateTicket={() => setTickets((t) => new Set(t).add(selected.id))}
            />
          </div>
        )}
      </div>
    </div>
  );
}
