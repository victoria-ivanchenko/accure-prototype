// Site Map screen (Figma section "Site Map", node 14051:49011). Sample data: one site, its stations,
// inverters, battery enclosures and racks. Values on the nodes drawn in the design are copied from it.
import type { Status } from './status';

export type NodeKind = 'site' | 'station' | 'inverter' | 'enclosure' | 'rack';

/** A value on the card: plain text or a green chip ("Excellent", "Normal"). */
export type Metric = { label: string; value: string; chip?: boolean };

export type SiteNode = {
  id: string;
  name: string;
  kind: NodeKind;
  status: Status;
  /** Badge above the name, e.g. "Derating". */
  badge?: string;
  metrics: Metric[];
  logs: number;
  /** Lifetime and maintenance scores in %, shown with bars in the Systems panel. */
  scores: [lifetime: number, maintenance: number];
  performance: [string, string][];
  specs: [string, string][];
  children: SiteNode[];
};

const inverterSpecs = (n: number): [string, string][] => [
  ['Device name', `Sunny Central Hybrid DC Coupling 10.177.1.${130 + n}`],
  ['Product', 'SC 2500-EV-10'],
  ['Product group', 'Central inverter'],
  ['Date of commissioning', '2025.03.07'],
  ['Firmware version', '10.03.13.R'],
];

const rack = (id: string, n: number, soc: number, temp: number, status: Status = 'Normal'): SiteNode => ({
  id,
  name: `Rack ${n}`,
  kind: 'rack',
  status,
  metrics: [
    { label: 'BMS SoC', value: `${soc}%` },
    { label: 'Max temperature', value: `${temp}°C` },
    { label: 'Alert status', value: status, chip: true },
  ],
  logs: status === 'Normal' ? 0 : status === 'Warning' ? 3 : 7,
  // Scores track the SoC, kept within 10–96 %.
  scores: [Math.min(96, Math.max(12, soc + 4)), Math.min(94, Math.max(10, soc + 1))],
  performance: [
    ['BMS SoC', `${soc}%`],
    ['Max temperature', `${temp} °C`],
    ['Min cell voltage', '3.21 V'],
    ['Max cell voltage', '3.34 V'],
  ],
  specs: [
    ['Device name', `Battery rack R-${n}`],
    ['Cell chemistry', 'LFP'],
    ['Capacity', '280 Ah'],
    ['Date of commissioning', '2025.03.07'],
  ],
  children: [],
});

const enclosure = (id: string, status: Status, soc: number, available: number, regainable: number, racks: SiteNode[]): SiteNode => ({
  id,
  name: 'Battery Enclosure',
  kind: 'enclosure',
  status,
  metrics: [
    { label: 'SoC', value: `${soc}%` },
    { label: 'Available energy', value: `${available} MWh` },
    { label: 'Regainable energy', value: `${regainable} MWh` },
  ],
  logs: status === 'Normal' ? 2 : 11,
  scores: [62, 58],
  performance: [
    ['SoC', `${soc}%`],
    ['Available energy', `${available} MWh`],
    ['Regainable energy', `${regainable} MWh`],
    ['Racks', String(racks.length)],
  ],
  specs: [
    ['Device name', 'Battery enclosure BE-4000'],
    ['Product group', 'Battery storage'],
    ['Capacity', '4.7 MWh'],
    ['Date of commissioning', '2025.03.07'],
  ],
  children: racks,
});

// Every enclosure holds 12 racks with a mix of statuses; the mix leans towards the enclosure's own status.
const RACKS = 12;
const rackMix: Record<Status, Status[]> = {
  Normal: ['Normal', 'Normal', 'Warning', 'Normal', 'Normal', 'Normal', 'Critical', 'Normal', 'Warning', 'Normal', 'Normal', 'Normal'],
  Warning: ['Warning', 'Normal', 'Warning', 'Warning', 'Normal', 'Critical', 'Warning', 'Normal', 'Warning', 'Normal', 'Warning', 'Normal'],
  Critical: ['Critical', 'Critical', 'Warning', 'Critical', 'Normal', 'Critical', 'Critical', 'Warning', 'Critical', 'Critical', 'Normal', 'Critical'],
};

type RackValues = { soc: number; temp: number; status: Status };

/** SoC and temperature that fit a rack's status (critical racks run low and hot). */
const valuesFor = (status: Status, i: number): RackValues =>
  status === 'Critical'
    ? { status, soc: 8 + ((i * 5) % 20), temp: 38 + ((i * 3) % 8) }
    : status === 'Warning'
      ? { status, soc: 40 + ((i * 11) % 28), temp: 33 + (i % 5) }
      : { status, soc: 72 + ((i * 7) % 20), temp: 29 + (i % 4) };

/** The 12 racks of an enclosure; `pinned` fixes the values of racks drawn in the design. */
const racksFor = (prefix: string, enclosureStatus: Status, pinned: Record<number, RackValues> = {}) => {
  // Shift the pattern per enclosure so neighbouring enclosures don't look identical.
  const shift = [...prefix].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % RACKS;
  return Array.from({ length: RACKS }, (_, i) => {
    const n = i + 1;
    const v = pinned[n] ?? valuesFor(rackMix[enclosureStatus][(i + shift) % RACKS], i);
    return rack(`${prefix}-rack-${n}`, n, v.soc, v.temp, v.status);
  });
};

const inverter = (
  id: string,
  n: number,
  status: Status,
  power: string,
  options: { badge?: string; temp?: number; health?: string; children?: SiteNode[] } = {},
): SiteNode => {
  const temp = options.temp ?? 34;
  return {
    id,
    name: `Inverter ${n}`,
    kind: 'inverter',
    status,
    badge: options.badge,
    metrics: [
      { label: 'AC Power', value: power },
      { label: 'Temperature', value: `${temp}°C` },
      { label: 'Health', value: options.health ?? 'Excellent', chip: true },
    ],
    logs: status === 'Normal' ? 4 : 17,
    scores: [41.7, 44.7],
    performance: [
      ['AC Power', power],
      ['DC Power', '3.55 KW'],
      ['Health Score', '88%'],
      ['Temperature 1', `${temp - 6} °C`],
      ['Temperature 2', `${temp - 6} °C`],
      ['Last data point', '04:12 pm'],
    ],
    specs: inverterSpecs(n),
    children: options.children ?? [],
  };
};

const station = (id: string, n: number, status: Status, power: number, efficiency: number, children: SiteNode[]): SiteNode => ({
  id,
  name: `Station ${n}`,
  kind: 'station',
  status,
  metrics: [
    { label: 'Power', value: `${power} MW` },
    { label: 'Efficiency', value: `${efficiency}%` },
  ],
  logs: status === 'Critical' ? 41 : 24,
  scores: [41.7, 44.7],
  performance: [
    ['Efficiency', `${efficiency}%`],
    ['Temperature', '28 °C'],
    ['String currents', '750 A'],
    ['Reactive Power', '2800 Kvr'],
  ],
  specs: inverterSpecs(n),
  children,
});

export const site: SiteNode = {
  id: 'site-a',
  name: 'Site A',
  kind: 'site',
  status: 'Normal',
  metrics: [
    { label: 'Power', value: '245 MW' },
    { label: 'Efficiency', value: '87%' },
  ],
  logs: 89,
  scores: [52.4, 48.1],
  performance: [
    ['Efficiency', '87%'],
    ['Stations', '3'],
    ['Reactive Power', '8400 Kvr'],
  ],
  specs: [
    ['Site name', 'Site A'],
    ['Location', 'Lower Saxony, DE'],
    ['Grid connection', '110 kV'],
    ['Date of commissioning', '2025.03.07'],
  ],
  children: [
    station('st-1', 1, 'Normal', 25, 89, [
      inverter('st-1-inv-1', 1, 'Normal', '8.4 MW', { children: [enclosure('st-1-inv-1-be', 'Normal', 78, 3.7, 0.4, racksFor('st-1-inv-1', 'Normal'))] }),
      inverter('st-1-inv-2', 2, 'Normal', '8.3 MW', { temp: 33, children: [enclosure('st-1-inv-2-be', 'Normal', 80, 3.8, 0.5, racksFor('st-1-inv-2', 'Normal'))] }),
    ]),
    station('st-2', 2, 'Normal', 25, 89, [
      inverter('st-2-inv-1', 1, 'Normal', '25 MW', { children: [enclosure('st-2-inv-1-be', 'Normal', 84, 4.0, 0.3, racksFor('st-2-inv-1', 'Normal'))] }),
      inverter('st-2-inv-2', 2, 'Warning', '245.8 kW', { health: 'Fair', children: [enclosure('st-2-inv-2-be', 'Warning', 64, 3.0, 1.2, racksFor('st-2-inv-2', 'Warning'))] }),
      inverter('st-2-inv-3', 3, 'Normal', '25 MW', {
        badge: 'Derating',
        children: [
          enclosure(
            'st-2-inv-3-be',
            'Warning',
            81,
            3.9,
            0.8,
            // Racks 1, 2 and 12 as drawn in the design.
            racksFor('st-2-inv-3', 'Warning', {
              1: { soc: 82, temp: 31, status: 'Normal' },
              2: { soc: 80, temp: 30, status: 'Warning' },
              12: { soc: 79, temp: 33, status: 'Normal' },
            }),
          ),
        ],
      }),
    ]),
    station('st-3', 3, 'Critical', 21, 71, [
      inverter('st-3-inv-1', 1, 'Critical', '0 kW', { temp: 58, health: 'Poor', children: [enclosure('st-3-inv-1-be', 'Critical', 22, 1.1, 2.6, racksFor('st-3-inv-1', 'Critical'))] }),
      inverter('st-3-inv-2', 2, 'Normal', '10.6 MW', { children: [enclosure('st-3-inv-2-be', 'Normal', 76, 3.6, 0.5, racksFor('st-3-inv-2', 'Normal'))] }),
    ]),
  ],
};

export type FlatNode = SiteNode & { path: string; parentId: string | null };

/** Every node in tree order, with its path for the Systems list ("Site A / Station 2", "Station 2 / Inverter 3 / Battery Enclosure"). */
export function flatten(root: SiteNode): FlatNode[] {
  const walk = (node: SiteNode, names: string[], parentId: string | null): FlatNode[] => {
    const path = [...names, node.name];
    // The site name is left out below the stations to keep the rows short.
    const label = path.length <= 2 ? path.join(' / ') : path.slice(1).join(' / ');
    return [{ ...node, path: label, parentId }, ...node.children.flatMap((child) => walk(child, path, node.id))];
  };
  return walk(root, [], null);
}
