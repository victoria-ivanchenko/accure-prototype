// Sample alerts for the Alerts screen (ACCURE x SMA Figma, "Alerts" section).

export type Severity = 'Critical' | 'Warning';
export type DeviceKind = 'inverter' | 'battery';

export type Alert = {
  id: string;
  site: string;
  system: string;
  device: DeviceKind;
  status: Severity;
  category: string;
  detection: string;
  title: string;
  resolved: 'Yes' | 'No';
  affectedIds: string;
  mostRecent: string;
  activeSince: string;
  impactMeasured: string;
  impactPotential: string;
  costBenefit: string;
};

const base = { mostRecent: '2025-03-11', activeSince: '10d', impactMeasured: '8 MWh', impactPotential: '15 MWh', costBenefit: '0.1' };

export const alertGroups: { site: string; alerts: Alert[] }[] = [
  {
    site: 'Helios Prime',
    alerts: [
      { ...base, id: 'hp-1', site: 'Helios Prime', system: 'Helios Prime / Inverter 12', device: 'inverter', status: 'Critical', category: 'Temperature Sensor', detection: 'Temperature Sensor Deviation', title: 'Elevated Stack Temperature', resolved: 'No', affectedIds: 'INV-12' },
      { ...base, id: 'hp-2', site: 'Helios Prime', system: 'Helios Prime / Inverter 12', device: 'inverter', status: 'Warning', category: 'Cooling System', detection: 'Cooling Curve Deviation', title: 'Accelerated Component Wear', resolved: 'Yes', affectedIds: 'INV-12' },
      { ...base, id: 'hp-3', site: 'Helios Prime', system: 'Helios Prime / Inverter 20', device: 'inverter', status: 'Warning', category: 'Performance', detection: 'Efficiency Deviation', title: 'Slight Efficiency Drop', resolved: 'Yes', affectedIds: 'INV-12' },
      { ...base, id: 'hp-4', site: 'Helios Prime', system: 'Helios Prime / Station 16 / BESS 2', device: 'battery', status: 'Warning', category: 'Battery Cell', detection: 'Damaged Module detected', title: 'Performance Reduction through limiting Battery Modules.', resolved: 'No', affectedIds: 'Bat-16-2' },
      { ...base, id: 'hp-5', site: 'Helios Prime', system: 'Helios Prime / Station 32 / BESS 1', device: 'battery', status: 'Warning', category: 'Battery Balancing', detection: 'Stranded energy detected', title: 'Insufficient Balancing Routing', resolved: 'No', affectedIds: 'Bat-32-1' },
    ],
  },
  {
    site: 'Aurora Field',
    alerts: [
      { ...base, id: 'af-1', site: 'Aurora Field', system: 'Aurora Field/ Inverter 03', device: 'inverter', status: 'Warning', category: 'Performance', detection: 'Efficiency Deviation', title: 'Slight Efficiency Drop', resolved: 'No', affectedIds: 'INV-12' },
      { ...base, id: 'af-2', site: 'Aurora Field', system: 'Aurora Field/ Inverter 41', device: 'inverter', status: 'Warning', category: 'Lifetime', detection: 'Cycle Limit Proximity', title: 'Limited Remaining Lifetime', resolved: 'Yes', affectedIds: 'INV-12' },
      { ...base, id: 'af-3', site: 'Aurora Field', system: 'Aurora Field/ Inverter 43', device: 'inverter', status: 'Warning', category: 'Lifetime', detection: 'Cycle Limit Proximity', title: 'Limited Remaining Lifetime', resolved: 'Yes', affectedIds: 'INV-12' },
      { ...base, id: 'af-4', site: 'Aurora Field', system: 'Aurora Field/ Inverter 44', device: 'inverter', status: 'Warning', category: 'Lifetime', detection: 'Cycle Limit Proximity', title: 'Limited Remaining Lifetime', resolved: 'No', affectedIds: 'INV-12' },
    ],
  },
];

/** Columns after the fixed System ID, device and Status columns; users can reorder these. */
export type ColumnKey = 'category' | 'detection' | 'title' | 'resolved' | 'affectedIds' | 'mostRecent' | 'activeSince' | 'impactMeasured' | 'impactPotential' | 'costBenefit';

export type Column = { key: ColumnKey; label: string[]; width: number; muted?: boolean };

export const defaultColumns: Column[] = [
  { key: 'category', label: ['Alert Category'], width: 160 },
  { key: 'detection', label: ['Alert Detection'], width: 230 },
  { key: 'title', label: ['Alert Title'], width: 230 },
  { key: 'resolved', label: ['Resolved'], width: 120 },
  { key: 'affectedIds', label: ['Affected IDs'], width: 160 },
  { key: 'mostRecent', label: ['Most Recent'], width: 150 },
  { key: 'activeSince', label: ['Active Since'], width: 140 },
  { key: 'impactMeasured', label: ['Impact', '(Measured)'], width: 140, muted: true },
  { key: 'impactPotential', label: ['Impact', '(Potential)'], width: 140, muted: true },
  { key: 'costBenefit', label: ['Cost', 'Benefit'], width: 120, muted: true },
];

export const systemLogs = ['Inverter communication lost', 'Inverter communication lost', 'Inverter communication lost'];
