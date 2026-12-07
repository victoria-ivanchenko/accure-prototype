// Tickets screen (Figma section "Tickets", node 14039:44524). Sample data from the design.

export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type TicketState = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type FixCategory = 'Hardware' | 'Software' | 'Communication' | 'Maintenance';

export type Ticket = {
  id: string;
  site: string;
  done: boolean;
  header: string;
  /** Task line shown at the top of the details card. */
  task: string;
  priority: Priority;
  state: TicketState;
  type: string;
  system: string;
  location: string;
  dueDate: string;
  eventStart: string;
  assignee: string;
  fixCategory: FixCategory;
  outageHours: number;
  travelHours: number;
};

export const priorities: Priority[] = ['Urgent', 'High', 'Medium', 'Low'];
export const ticketStates: TicketState[] = ['To Do', 'In Progress', 'In Review', 'Done'];
export const fixCategories: FixCategory[] = ['Hardware', 'Software', 'Communication', 'Maintenance'];
export const assignees = ['Unassigned', 'SMA Service Technician', 'Site Operator', 'Field Engineer'];

const UNSET = '--';

function plantTickets(site: string): Ticket[] {
  const slug = site.toLowerCase().replace(/\s+/g, '-');
  const system = `${site} / Inverter 12`;
  return [
    {
      id: `${slug}-1`,
      site,
      done: false,
      header: 'Inspect inverter cooling',
      task: 'Inspect inverter cooling system',
      priority: 'Urgent',
      state: 'To Do',
      type: 'Manual',
      system,
      location: 'Feeder 1 / Inverter 12',
      dueDate: '2025-09-15',
      eventStart: '2025-09-15',
      assignee: 'Unassigned',
      fixCategory: 'Maintenance',
      outageHours: 0,
      travelHours: 0,
    },
    {
      id: `${slug}-2`,
      site,
      done: false,
      header: 'Restart inverter',
      task: 'Restart inverter remotely',
      priority: 'Low',
      state: 'In Progress',
      type: 'SMA Service',
      system,
      location: 'Feeder 1 / Inverter 12',
      dueDate: UNSET,
      eventStart: '2025-09-15',
      assignee: UNSET,
      fixCategory: 'Software',
      outageHours: 0,
      travelHours: 0,
    },
    {
      id: `${slug}-3`,
      site,
      done: true,
      header: 'Replace inverter component',
      task: 'Arrange inverter component replacement',
      priority: 'Urgent',
      state: 'In Review',
      type: 'Manual',
      system,
      location: 'Feeder 1 / Inverter 12',
      dueDate: '2025-09-15',
      eventStart: '2025-09-15',
      assignee: 'Unassigned',
      fixCategory: 'Hardware',
      outageHours: 0,
      travelHours: 0,
    },
    {
      id: `${slug}-4`,
      site,
      done: false,
      header: 'Check communication link',
      task: 'Check inverter communication link',
      priority: 'Urgent',
      state: 'Done',
      type: 'Manual',
      system,
      location: 'Feeder 1 / Inverter 12',
      dueDate: '2025-09-15',
      eventStart: '2025-09-15',
      assignee: 'Unassigned',
      fixCategory: 'Communication',
      outageHours: 0,
      travelHours: 0,
    },
  ];
}

export const ticketSites = ['Plant A', 'Plant B'];

export const initialTickets: Ticket[] = ticketSites.flatMap(plantTickets);

let created = 0;

/** A blank ticket for the "+" button next to a site name. */
export function newTicket(site: string): Ticket {
  created += 1;
  return {
    id: `new-${created}`,
    site,
    done: false,
    header: 'New ticket',
    task: 'Describe the work to be done',
    priority: 'Medium',
    state: 'To Do',
    type: 'Manual',
    system: `${site} / Inverter 12`,
    location: 'Feeder 1 / Inverter 12',
    dueDate: UNSET,
    eventStart: new Date().toISOString().slice(0, 10),
    assignee: 'Unassigned',
    fixCategory: 'Hardware',
    outageHours: 0,
    travelHours: 0,
  };
}

export type TicketColumnKey = 'header' | 'priority' | 'state' | 'type' | 'system' | 'dueDate' | 'eventStart' | 'assignee';

export const ticketColumns: { key: TicketColumnKey; label: string; width: number }[] = [
  { key: 'header', label: 'Ticket header', width: 290 },
  { key: 'priority', label: 'Priority', width: 120 },
  { key: 'state', label: 'State', width: 120 },
  { key: 'type', label: 'Type', width: 120 },
  { key: 'system', label: 'ID', width: 190 },
  { key: 'dueDate', label: 'Due Date', width: 190 },
  { key: 'eventStart', label: 'Event Start', width: 190 },
  { key: 'assignee', label: 'Assignee', width: 120 },
];

export const DONE_COLUMN_WIDTH = 90;
