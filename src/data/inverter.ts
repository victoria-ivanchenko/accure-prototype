// Inverter Analytics screen (Figma section "Inventer", node 14051:17238). Sample data.

export type InverterId = 'inv-01' | 'inv-02';

export const inverters: { id: InverterId; name: string; color: string }[] = [
  // Line colours come from the design's trend chart.
  { id: 'inv-01', name: 'Inverter 01', color: '#4a5568' },
  { id: 'inv-02', name: 'Inverter 02', color: '#5edab7' },
];

export type KpiKey = 'reception' | 'health' | 'selfConsumption' | 'thermal' | 'clipping' | 'power' | 'lifetime';

export type Kpi = {
  key: KpiKey;
  title: string;
  unit: string;
  /** Shown before the value, e.g. Δ for the thermal cycle delta. */
  prefix?: string;
  decimals: number;
  /** The two small lines under the title, as in the design. */
  stats: [label: string, value: string][];
  /** Latest value per inverter; the tile shows the mean of the selected ones. */
  latest: Record<InverterId, number>;
  /** Day-to-day spread of the generated trend. */
  noise: number;
  domain: [number, number];
  axisLabel: string;
  /** Not available yet: the tile shows "Coming soon" (Figma frame "In Development"). */
  inDevelopment?: boolean;
  highlight?: boolean;
  details: string[];
};

export const kpis: Kpi[] = [
  {
    key: 'reception',
    title: 'Data Reception Rate',
    unit: '%',
    decimals: 1,
    stats: [['Min', '91 %'], ['Max', '99 %']],
    latest: { 'inv-01': 94.8, 'inv-02': 91.6 },
    noise: 0.5,
    domain: [80, 100],
    axisLabel: 'Data Reception in %',
    details: [
      'Conservative ranges are usually between 95 % and 100 %; values below 90 % mean data is missing and other KPIs are less reliable.',
      'Latest state shows the inverters reporting more than 90 % of their expected data points.',
      'The calculation method is: received data points ÷ expected data points over the day.',
    ],
  },
  {
    key: 'health',
    title: 'Health Score\n(Monitoring KPI)',
    unit: '-',
    decimals: 1,
    stats: [['Min', '2.3'], ['Max', '4.7']],
    latest: { 'inv-01': 2.6, 'inv-02': 2.4 },
    noise: 0.12,
    domain: [0, 5],
    axisLabel: 'Health Score',
    details: [
      'Conservative ranges are usually between 3 and 5; values below 2.5 mean the inverter needs attention.',
      'Latest state shows the inverters slightly below the conservative range.',
      'The calculation method is: weighted score of alarms, derating events and temperature excursions (0–5).',
    ],
  },
  {
    key: 'selfConsumption',
    title: 'Daily Self Consumption (per Throughput)',
    unit: '%',
    decimals: 0,
    stats: [['Min', '76%'], ['Max', '98%']],
    latest: { 'inv-01': 79, 'inv-02': 77 },
    noise: 2.5,
    domain: [60, 100],
    axisLabel: 'Self Consumption in %',
    details: [
      'Conservative ranges are usually between 75 % and 100 %; values above 100 % mean metering is inconsistent.',
      'Latest state shows self consumption at the lower end of the range.',
      'The calculation method is: energy consumed by the inverter ÷ energy passed through per day.',
    ],
  },
  {
    key: 'thermal',
    title: 'Daily Thermal Cycles',
    unit: '°C',
    prefix: 'Δ',
    decimals: 0,
    stats: [['Max T', '55 °C'], ['Max Delta', '22 °C']],
    latest: { 'inv-01': 22, 'inv-02': 20 },
    noise: 1.5,
    domain: [0, 40],
    axisLabel: 'Temperature delta in °C',
    details: [
      'Conservative ranges are usually between 10 °C and 25 °C; values above 30 °C mean faster ageing of power modules.',
      'Latest state shows daily temperature swings within the conservative range.',
      'The calculation method is: highest minus lowest heat-sink temperature per day.',
    ],
  },
  {
    key: 'clipping',
    title: 'Daily Solar Clipping / Curtailment',
    unit: 'kWh',
    decimals: 0,
    stats: [['Min', '0 kWh'], ['Max', '28 kWh']],
    latest: { 'inv-01': 12, 'inv-02': 8 },
    noise: 4,
    domain: [0, 30],
    axisLabel: 'Clipped energy in kWh',
    details: [
      'Conservative ranges are usually between 0 and 20 kWh per day; values above that mean the inverter is undersized or curtailed.',
      'Latest state shows moderate clipping on sunny days.',
      'The calculation method is: modelled DC energy minus delivered AC energy while at the power limit.',
    ],
  },
  {
    key: 'power',
    title: 'Max daily Power',
    unit: 'kW',
    decimals: 0,
    stats: [['Input', '1500 kW'], ['Output', '1400 kW']],
    latest: { 'inv-01': 1460, 'inv-02': 1400 },
    noise: 30,
    domain: [1000, 1600],
    axisLabel: 'Max power in kW',
    details: [
      'Conservative ranges are usually between 80 % and 100 % of the rated 1500 kW; lower peaks on sunny days mean derating.',
      'Latest state shows daily peaks close to the rated power.',
      'The calculation method is: highest 1-minute AC output power of the day.',
    ],
  },
  {
    key: 'lifetime',
    title: 'Lifetime Score',
    unit: '%',
    decimals: 0,
    stats: [],
    latest: { 'inv-01': 77, 'inv-02': 75 },
    noise: 0.3,
    domain: [60, 100],
    axisLabel: 'Lifetime Score in %',
    highlight: true,
    details: [
      'Conservative ranges are usually above 70 %; values below 60 % mean the inverter is ageing faster than planned.',
      'Latest state shows about three quarters of the design life remaining.',
      'The calculation method is: remaining useful life from thermal cycling and load history ÷ design life.',
    ],
  },
];

/** The design's charts end on Dec 16. */
export const END_DATE = new Date(Date.UTC(2025, 11, 16));

export const dateRanges = [7, 30, 90] as const;
export type DateRange = (typeof dateRanges)[number];

// Small deterministic PRNG so the charts look the same on every load.
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DAYS = 90;

/** 90 days of values per KPI and inverter, ending on the latest value. */
export const trends: Record<KpiKey, Record<InverterId, number[]>> = Object.fromEntries(
  kpis.map((kpi, k) => [
    kpi.key,
    Object.fromEntries(
      inverters.map((inv, i) => {
        const rand = random(97 * (k + 1) + i * 13);
        const values: number[] = [];
        let drift = 0;
        for (let d = 0; d < DAYS; d++) {
          drift = drift * 0.85 + (rand() - 0.5) * kpi.noise;
          const wave = Math.sin(d / 9 + i) * kpi.noise * 0.6;
          values.push(kpi.latest[inv.id] + drift + wave);
        }
        values[DAYS - 1] = kpi.latest[inv.id];
        return [inv.id, values.map((v) => Math.min(kpi.domain[1], Math.max(kpi.domain[0], v)))];
      }),
    ),
  ]),
) as Record<KpiKey, Record<InverterId, number[]>>;

export function dayOf(index: number, range: number) {
  const date = new Date(END_DATE);
  date.setUTCDate(date.getUTCDate() - (range - 1 - index));
  return date;
}

export const formatDay = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export type AvailabilityState = 'Operational' | 'Offline' | 'Inactive' | 'Error';

// Bar colours and order from the design; the legend lists them as Operational, Error, Inactive, Offline.
export const availabilityStates: { state: AvailabilityState; color: string }[] = [
  { state: 'Operational', color: 'var(--primary)' },
  { state: 'Offline', color: 'var(--sky-600)' },
  { state: 'Inactive', color: 'var(--sky-300)' },
  { state: 'Error', color: 'var(--foreground)' },
];
export const availabilityLegend: AvailabilityState[] = ['Operational', 'Error', 'Inactive', 'Offline'];

/** Hours per state over the last 10 days (bar lengths measured from the design). */
export const availability: Record<InverterId, Record<AvailabilityState, number>> = {
  'inv-01': { Operational: 180, Offline: 10, Inactive: 5, Error: 10 },
  'inv-02': { Operational: 185, Offline: 8, Inactive: 7, Error: 12 },
};

export function formatKpi(kpi: Kpi, value: number) {
  return `${kpi.prefix ?? ''}${value.toFixed(kpi.decimals)}`;
}
