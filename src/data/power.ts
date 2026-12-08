// Sample data for the Power screen (ACCURE x SMA Figma, "Navigation Config").

export type Status = 'ok' | 'warning';

export type Container = { id: string; name: string; status: Status };
export type Site = { id: string; name: string; status: Status; containers: Container[] };

const containers = (siteId: string, statuses: Status[]): Container[] =>
  statuses.map((status, i) => ({ id: `${siteId}-c${i + 1}`, name: `Container ${i + 1}`, status }));

export const sites: Site[] = [
  { id: 'site-a', name: 'Site A', status: 'warning', containers: containers('site-a', ['ok', 'warning', 'warning', 'warning', 'ok']) },
  { id: 'site-b', name: 'Site B', status: 'ok', containers: containers('site-b', ['ok', 'ok', 'ok']) },
  { id: 'site-c', name: 'Site C', status: 'ok', containers: containers('site-c', ['ok', 'ok']) },
];

/** The Data Explorer design shows Site A with containers 4 and 5 selected. */
export const initialSelection = ['site-a-c4', 'site-a-c5'];

export type Channel = 1 | 2 | 3;
export const channels: Channel[] = [1, 2, 3];

export type Unit = 'V' | '%' | '°F' | 'MW';

export type ParameterRow = {
  id: string;
  label: string;
  /** Shown after the label in small grey type, e.g. "(rack only)". */
  note?: string;
  level: 'parent' | 'child' | 'top';
  unit: Unit;
  selected: Channel[];
};

/** Electrician parameters (Data Explorer design); Voltage has statistic sub-rows. */
export const electricianRows: ParameterRow[] = [
  { id: 'voltage', label: 'Voltage (V)', level: 'parent', unit: 'V', selected: [] },
  { id: 'average', label: 'Average', level: 'child', unit: 'V', selected: [1] },
  { id: 'minimum', label: 'Minimum', level: 'child', unit: 'V', selected: [1] },
  { id: 'maximum', label: 'Maximum', level: 'child', unit: 'V', selected: [] },
  { id: 'limits', label: 'Limits', note: '(rack only)', level: 'child', unit: 'V', selected: [] },
  { id: 'median', label: 'Median', note: '(site only)', level: 'child', unit: 'V', selected: [] },
  { id: 'soc', label: 'State of Charge (%)', level: 'top', unit: '%', selected: [1] },
  { id: 'temperature', label: 'Temperature (°F)', level: 'top', unit: '°F', selected: [1] },
  { id: 'sitePower', label: 'Site Power (MW)', level: 'top', unit: 'MW', selected: [] },
];

/** A chart has room for three value axes. */
export const MAX_AXES = 3;

/** Units plotted by the selection, in row order. */
export const unitsInUse = (rows: ParameterRow[]) =>
  rows.filter((r) => r.level !== 'parent' && r.selected.length).reduce<Unit[]>((units, r) => (units.includes(r.unit) ? units : [...units, r.unit]), []);

/** A row whose unit would need a fourth axis cannot be selected. */
export const isBlocked = (row: ParameterRow, rows: ParameterRow[]) => {
  const units = unitsInUse(rows);
  return units.length >= MAX_AXES && !units.includes(row.unit);
};

export const otherParameterGroups = [
  { id: 'battery-1', name: 'Battery', count: '0/150' },
  { id: 'statistics-1', name: 'Statistics', count: '0/256' },
  { id: 'battery-2', name: 'Battery', count: '0/385' },
  { id: 'statistics-2', name: 'Statistics', count: '0/127' },
];
