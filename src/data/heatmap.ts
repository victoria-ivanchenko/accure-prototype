// Heat Map screen (Figma section "Heat Map", node 14051:30940). Sample data.
import { random } from './analytics';

export type Status = 'Normal' | 'Warning' | 'Critical';

export const statusColor: Record<Status, string> = {
  Normal: 'var(--heat-normal)',
  Warning: 'var(--heat-warning)',
  Critical: 'var(--heat-critical)',
};

/** Colour of the SOC values and bars in the unit details. */
export const socColor: Record<Status, string> = {
  Normal: 'var(--soc-good)',
  Warning: 'var(--yellow-500)',
  Critical: 'var(--red-500)',
};

/** The heat map's first column is the week of Jan 1, 2025; one column per week. */
export const START_DATE = new Date(Date.UTC(2025, 0, 1));
export const WEEKS = 50;
const DAY = 86_400_000;

export const weekStart = (week: number) => new Date(START_DATE.getTime() + week * 7 * DAY);
export const weekOf = (date: Date) => Math.floor((date.getTime() - START_DATE.getTime()) / (7 * DAY));
export const LAST_DATE = new Date(START_DATE.getTime() + (WEEKS * 7 - 1) * DAY);

export const timelines = [
  { label: 'Last 12 months', weeks: 50 },
  { label: 'Last 6 months', weeks: 26 },
  { label: 'Last 3 months', weeks: 13 },
] as const;

export const parameters = ['AC/DC Power Ratio (%)', 'BMS SOC (%)', 'SOC Offset (%)', 'Cell Temperature (°C)'] as const;
export type Parameter = (typeof parameters)[number];

export type Unit = {
  index: number;
  /** Row label, e.g. "Inv 15". */
  label: string;
  /** Popover title, e.g. "INV-15". */
  code: string;
  /** Systems panel title, e.g. "Plant A / Inverter 15". */
  name: string;
  logs: number;
  accureSoc: number;
  bmsSoc: number;
  specs: [label: string, value: string][];
};

const pick = <T,>(rand: () => number, items: readonly T[]) => items[Math.floor(rand() * items.length)];

export const units: Unit[] = Array.from({ length: 100 }, (_, i) => {
  const n = i + 1;
  const rand = random(7919 * n);
  const accureSoc = Math.round((25 + rand() * 60) * 10) / 10;
  const offset = Math.round(rand() * 6 - 1);
  return {
    index: i,
    label: `Inv ${n}`,
    code: `INV-${n}`,
    name: `Plant ${n <= 50 ? 'A' : 'B'} / Inverter ${n}`,
    logs: rand() < 0.6 ? 0 : 1 + Math.floor(rand() * 4),
    accureSoc,
    bmsSoc: Math.round((accureSoc + offset) * 10) / 10,
    // The design repeats "Device Type"; the second one is the unit type.
    specs: [
      ['Capacity', '1,000,000 Ah'],
      ['Cell Type', pick(rand, ['Celltypea', 'Celltypeb'])],
      ['Device Type', pick(rand, ['Manufacturerx', 'Manufacturery'])],
      ['Cell Chemistry', pick(rand, ['LFP', 'NMC'])],
      ['Unit Type', pick(rand, ['Unittypea', 'Unittypeb'])],
    ],
  };
});

/** Weekly status per unit for each parameter: mostly normal, with runs of warnings and some critical weeks. */
export const statuses: Record<Parameter, Status[][]> = Object.fromEntries(
  parameters.map((parameter, p) => {
    const rows = units.map((unit) => {
      const rand = random(104729 * (p + 1) + unit.index * 31);
      let previous: Status = 'Normal';
      return Array.from({ length: WEEKS }, () => {
        const r = rand();
        // A warning or critical week makes the next one more likely to stay off-normal.
        const sticky = previous === 'Normal' ? 0 : 0.05;
        previous = r < 0.05 + sticky ? 'Critical' : r < 0.12 + sticky * 2 ? 'Warning' : 'Normal';
        return previous;
      });
    });
    return [parameter, rows];
  }),
) as Record<Parameter, Status[][]>;

export const socOffset = (unit: Unit) => Math.round((unit.bmsSoc - unit.accureSoc) * 10) / 10;
/** SOC values keep one decimal ("41.7%"); signed offsets drop a trailing .0 ("+3%"). */
export const formatPercent = (value: number, signed = false) =>
  signed ? `${value > 0 ? '+' : ''}${Number.isInteger(value) ? value : value.toFixed(1)}%` : `${value.toFixed(1)}%`;
