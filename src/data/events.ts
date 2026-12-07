// Event Logs screen (Figma section "Event Logs", node 14051:8247).
// The design repeats one sample row; these are generated around it so sorting,
// filtering and paging have something to work with.

export type EventCategory = 'Battery' | 'PCS' | 'Other';
export type EventState = 'Warning' | 'Alarm';

export type EventLog = {
  id: string;
  severity: number;
  site: string;
  description: string;
  state: EventState;
  source: string;
  category: EventCategory;
  /** ISO timestamps; shown as "2026-01-15 at 03:28". */
  eventStart: string;
  received: string;
  alarmDelaySeconds: number;
  durationSeconds: number;
  estimatedDowntime: string;
};

export const eventCategories: EventCategory[] = ['Battery', 'PCS', 'Other'];

const descriptions: { text: string; category: EventCategory }[] = [
  { text: 'Voltage threshold exceeded', category: 'PCS' },
  { text: 'Grid frequency deviation', category: 'PCS' },
  { text: 'Inverter communication lost', category: 'PCS' },
  { text: 'Cell temperature high', category: 'Battery' },
  { text: 'State of charge below limit', category: 'Battery' },
  { text: 'Module imbalance detected', category: 'Battery' },
  { text: 'Fire alarm panel fault', category: 'Other' },
  { text: 'HVAC unit offline', category: 'Other' },
];

const delays = [4, 60, 37];
const durations = [6 * 3600 + 48 * 60 + 37, 45 * 3600 + 53 * 60, 28 * 3600 + 18 * 60];
const downtimes = ['2-4 hours', '< 1 hour', '1 day'];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function generate(count: number): EventLog[] {
  const start = Date.UTC(2026, 0, 15, 3, 28);
  return Array.from({ length: count }, (_, i) => {
    // The first rows stay on the design's sample event; later ones vary.
    const variant = i < 13 ? 0 : (i * 5) % descriptions.length;
    const { text, category } = descriptions[variant];
    const site = i % 4 === 3 ? 'Plant B' : 'Plant A';
    const inverter = i < 13 ? 12 : 10 + ((i * 7) % 30);
    const eventStart = new Date(start - (i < 13 ? 0 : i * 37 * 60_000));
    const received = new Date(eventStart.getTime() + delays[i % 3] * 1000);
    return {
      id: `evt-${i + 1}`,
      severity: i < 13 ? 20 : [10, 20, 30][i % 3],
      site,
      description: text,
      state: i === 0 || i % 5 === 2 ? 'Warning' : 'Alarm',
      source: `${site} / Inverter ${inverter}`,
      category,
      eventStart: eventStart.toISOString(),
      received: received.toISOString(),
      alarmDelaySeconds: i === 0 ? 4 : delays[i % 3],
      durationSeconds: durations[i % 3],
      estimatedDowntime: downtimes[i % 3],
    };
  });
}

export const eventLogs = generate(68);

export function formatTimestamp(iso: string) {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} at ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** 4 → "4s", 60 → "1m 0s", 24600 → "6h 48m 37s", 165180 → "1d 21h 53m". */
export function formatDuration(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m ${s}s`;
  if (m) return `${m}m ${s}s`;
  return `${s}s`;
}

export type EventColumnKey = 'severity' | 'site' | 'description' | 'state' | 'source' | 'eventStart' | 'received' | 'alarmDelaySeconds' | 'durationSeconds';

export const eventColumns: { key: EventColumnKey; label: string; width: number; format?: (e: EventLog) => string }[] = [
  { key: 'severity', label: 'Severity', width: 95 },
  { key: 'site', label: 'Site', width: 110 },
  { key: 'description', label: 'Description', width: 287 },
  { key: 'state', label: 'State', width: 100 },
  { key: 'source', label: 'Source ID', width: 210 },
  { key: 'eventStart', label: 'Event start', width: 160, format: (e) => formatTimestamp(e.eventStart) },
  { key: 'received', label: 'Received', width: 160, format: (e) => formatTimestamp(e.received) },
  { key: 'alarmDelaySeconds', label: 'Alarm delay', width: 120, format: (e) => formatDuration(e.alarmDelaySeconds) },
  { key: 'durationSeconds', label: 'Duration', width: 198, format: (e) => formatDuration(e.durationSeconds) },
];

export function toCsv(events: EventLog[]) {
  const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const header = ['Category', ...eventColumns.map((c) => c.label)];
  const rows = events.map((e) => [e.category, ...eventColumns.map((c) => (c.format ? c.format(e) : String(e[c.key])))]);
  return [header, ...rows].map((r) => r.map(quote).join(',')).join('\n');
}
