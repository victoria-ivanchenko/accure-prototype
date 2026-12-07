// Shared model of the analytics screens (Inverter Analytics, Battery): KPI tiles, a trend chart,
// a stacked bar chart and a details card, driven by one config per screen.

/** An inverter or a plant: one line in the trend chart and one bar in the breakdown chart. */
export type Entity = { id: string; name: string; color: string };

export type Kpi = {
  key: string;
  title: string;
  unit: string;
  /** Shown before the value, e.g. Δ for the thermal cycle delta. */
  prefix?: string;
  decimals: number;
  /** The small lines under the title, as in the design. */
  stats: [label: string, value: string][];
  /** Tiles without stats show the range average instead (Inverter "Lifetime Score"). */
  showAverage?: boolean;
  /** Latest value per entity; the tile shows the mean of the selected ones. */
  latest: Record<string, number>;
  /** The tag in the tile's bottom right corner ("latest", "NOW", "SUM"). */
  tag: string;
  /** Day-to-day spread of the generated trend. */
  noise: number;
  domain: [number, number];
  axisLabel: string;
  /** Not available yet: the tile shows "Coming soon" (Figma frame "In Development"). */
  inDevelopment?: boolean;
  highlight?: boolean;
  details: string[];
};

/** The stacked bar chart: one bar per entity, one segment per state. */
export type Breakdown = {
  title: string;
  axisTitle: string;
  unit: string;
  /** Segment order and colours, left to right. */
  states: { state: string; color: string }[];
  /** Legend order, as in the design. */
  legend: string[];
  values: Record<string, Record<string, number>>;
};

export const dateRanges = [7, 30, 90] as const;
export type DateRange = (typeof dateRanges)[number];

export type AnalyticsConfig = {
  title: string;
  /** Singular noun for the picker, e.g. "inverter". */
  entityNoun: string;
  entities: Entity[];
  kpis: Kpi[];
  trends: Record<string, Record<string, number[]>>;
  breakdown: Breakdown;
  /** Title of the card under the charts; it lists the selected KPI's details. */
  detailsTitle: string;
  /** The tile tag style: Inverter's small grey badge or Battery's slate pill. */
  tagStyle: 'badge' | 'pill';
  /** Last day of the trends. */
  endDate: Date;
  /** Top bar control: a "Last N days" select (Inverter) or a date button that moves the end date (Battery). */
  dateControl: 'range' | 'date';
  defaultRange: DateRange;
  /** Hash route; `<route>/dev` shows `devKpi` as "In Development". */
  route: string;
  devKpi?: string;
};

export const TREND_DAYS = 90;

// Small deterministic PRNG so the charts look the same on every load.
export function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** 90 days of values per KPI and entity, ending on the latest value. */
export function makeTrends(kpis: Kpi[], entities: Entity[], seed = 97) {
  return Object.fromEntries(
    kpis.map((kpi, k) => [
      kpi.key,
      Object.fromEntries(
        entities.map((entity, i) => {
          const rand = random(seed * (k + 1) + i * 13);
          const values: number[] = [];
          let drift = 0;
          for (let d = 0; d < TREND_DAYS; d++) {
            drift = drift * 0.85 + (rand() - 0.5) * kpi.noise;
            const wave = Math.sin(d / 9 + i) * kpi.noise * 0.6;
            values.push(kpi.latest[entity.id] + drift + wave);
          }
          values[TREND_DAYS - 1] = kpi.latest[entity.id];
          return [entity.id, values.map((v) => Math.min(kpi.domain[1], Math.max(kpi.domain[0], v)))];
        }),
      ),
    ]),
  ) as Record<string, Record<string, number[]>>;
}

/** The date of point `index` in a range of `range` days ending on `end`. */
export function dayOf(index: number, range: number, end: Date) {
  const date = new Date(end);
  date.setUTCDate(date.getUTCDate() - (range - 1 - index));
  return date;
}

export const formatDay = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
export const formatDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function formatKpi(kpi: Kpi, value: number) {
  return `${kpi.prefix ?? ''}${value.toFixed(kpi.decimals)}`;
}
