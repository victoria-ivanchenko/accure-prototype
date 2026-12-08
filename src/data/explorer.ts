// Data Explorer chart (ACCURE x SMA Figma, section "Data Explorer"). Sample data.
import { random } from './analytics';
import type { Channel, ParameterRow, Unit } from './power';

/** The design's time axis: Oct 19 to Nov 17, 2025, two readings a day. */
export const START = Date.UTC(2025, 9, 19);
export const END = Date.UTC(2025, 10, 17);
export const POINTS = 59;
const STEP = (END - START) / (POINTS - 1);
export const timeOf = (index: number) => START + index * STEP;

/** Date labels the design places under the chart. */
export const dateTicks = [
  Date.UTC(2025, 9, 19),
  Date.UTC(2025, 9, 25),
  Date.UTC(2025, 9, 31),
  Date.UTC(2025, 10, 5),
  Date.UTC(2025, 10, 10),
  Date.UTC(2025, 10, 17),
];

export const formatTick = (time: number) => {
  const d = new Date(time);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${d.getUTCFullYear()}`;
};

export type Axis = { unit: Unit; title: string; domain: [number, number]; step: number };

export const axes: Record<Unit, Axis> = {
  V: { unit: 'V', title: 'Voltage (V)', domain: [0, 40], step: 10 },
  '%': { unit: '%', title: 'State of Charge (%)', domain: [0, 100], step: 25 },
  '°F': { unit: '°F', title: 'Temperature (°F)', domain: [68, 84], step: 4 },
  MW: { unit: 'MW', title: 'Site Power (MW)', domain: [0, 20], step: 5 },
};

type SeriesStyle = { name: string; color: string; dash?: 'dashed' | 'dotted'; make: (t: number, rand: () => number, phase: number) => number };

// Days per cycle of each signal, as in the design's curves.
const TAU = Math.PI * 2;
const voltage = (t: number, phase: number) => {
  const x = Math.sin((TAU * t) / 6.1 + phase);
  return 20 + 17 * Math.sign(x) * Math.abs(x) ** 0.7;
};

const styles: Record<string, SeriesStyle> = {
  average: { name: 'Average Voltage (V)', color: '#005088', make: (t, r, p) => voltage(t, p) + (r() - 0.5) * 3 },
  minimum: { name: 'Minimum Voltage (V)', color: '#005088', dash: 'dashed', make: (t, r, p) => voltage(t, p) - 4 - r() * 3 },
  maximum: { name: 'Maximum Voltage (V)', color: '#2563eb', make: (t, r, p) => voltage(t, p) + 3 + r() * 2 },
  limits: { name: 'Voltage Limit (V)', color: '#64748b', dash: 'dotted', make: () => 36 },
  median: { name: 'Median Voltage (V)', color: '#0f766e', make: (t, r, p) => voltage(t, p) - 1 + (r() - 0.5) * 2 },
  soc: { name: 'State of Charge (%)', color: '#06b6d4', make: (t, r, p) => 52 + 36 * Math.sin((TAU * t) / 9.6 + p + 0.3) + (r() - 0.5) * 2 },
  temperature: { name: 'Temperature (°F)', color: '#e6001d', make: (t, r, p) => 76 + 5.5 * Math.sin((TAU * t) / 15 + p + 1.4) + (r() - 0.5) * 1.6 },
  sitePower: { name: 'Site Power (MW)', color: '#16a34a', make: (t, r, p) => 10 + 6 * Math.sin((TAU * t) / 4 + p) + (r() - 0.5) * 2 },
};

/** Colours for systems 2 and 3, from the design's many-series frame. */
const extraColors = ['#3b82f6', '#a16207', '#9333ea', '#65a30d', '#db2777', '#f59e0b', '#0d9488', '#4f46e5'];

export type Series = {
  id: string;
  name: string;
  unit: Unit;
  color: string;
  dash?: 'dashed' | 'dotted';
  values: number[];
};

const cache = new Map<string, number[]>();
function valuesFor(rowId: string, channel: Channel, unit: Unit) {
  const key = `${rowId}-${channel}`;
  if (!cache.has(key)) {
    const style = styles[rowId];
    const rand = random(rowId.length * 977 + channel * 131);
    const [lo, hi] = axes[unit].domain;
    const phase = (channel - 1) * 1.3;
    const days = (index: number) => (timeOf(index) - START) / 86_400_000;
    cache.set(key, Array.from({ length: POINTS }, (_, i) => Math.min(hi, Math.max(lo, style.make(days(i), rand, phase)))));
  }
  return cache.get(key)!;
}

/** One series per selected parameter and system. System 1 keeps the parameter's colour; others take the next free one. */
export function seriesFor(rows: ParameterRow[]): Series[] {
  let extra = 0;
  return rows.flatMap((row) =>
    row.level === 'parent' || !styles[row.id]
      ? []
      : row.selected.map((channel) => {
          const style = styles[row.id];
          return {
            id: `${row.id}-${channel}`,
            name: channel === 1 ? style.name : `${style.name} · System ${channel}`,
            unit: row.unit,
            color: channel === 1 ? style.color : extraColors[extra++ % extraColors.length],
            dash: style.dash,
            values: valuesFor(row.id, channel, row.unit),
          };
        }),
  );
}

export const formatValue = (value: number, unit: Unit) => `${value.toFixed(1)} ${unit}`;

/** Context Module sample content. */
export const similarAlerts = { total: 17, latest: [{ name: 'HVAC Defect', severity: 'Critical', date: '2025-08-25' }, { name: 'HVAC Defect', severity: 'Critical', date: '2025-08-25' }, { name: 'HVAC Defect', severity: 'Critical', date: '2025-08-25' }] };
