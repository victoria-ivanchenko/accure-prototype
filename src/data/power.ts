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

/** The design shows Site A with all five containers selected. */
export const initialSelection = sites[0].containers.map((c) => c.id);

export type Channel = 1 | 2 | 3;
export const channels: Channel[] = [1, 2, 3];

export type ParameterRow = { id: string; label: string; level: 'parent' | 'child' | 'top'; selected: Channel[] };

/** Electrician parameters; Voltage has statistic sub-rows. */
export const electricianRows: ParameterRow[] = [
  { id: 'voltage', label: 'Voltage (V)', level: 'parent', selected: [] },
  { id: 'average', label: 'Average', level: 'child', selected: [] },
  { id: 'minimum', label: 'Minimum', level: 'child', selected: [2] },
  { id: 'maximum', label: 'Maximum', level: 'child', selected: [] },
  { id: 'limits', label: 'Limits', level: 'child', selected: [1, 2, 3] },
  { id: 'median', label: 'Median', level: 'child', selected: [] },
  { id: 'soc', label: 'State of Charge (%)', level: 'top', selected: [2] },
  { id: 'temperature', label: 'Temperature (°F)', level: 'top', selected: [] },
];

export const otherParameterGroups = [
  { id: 'battery-1', name: 'Battery', count: '0/150' },
  { id: 'statistics-1', name: 'Statistics', count: '0/256' },
  { id: 'battery-2', name: 'Battery', count: '0/385' },
  { id: 'statistics-2', name: 'Statistics', count: '0/127' },
];
