// Inverter Analytics screen (Figma section "Inventer", node 14051:17238). Sample data.
import { makeTrends, type AnalyticsConfig, type Entity, type Kpi } from './analytics';

const inverters: Entity[] = [
  // Line colours come from the design's trend chart.
  { id: 'inv-01', name: 'Inverter 01', color: '#4a5568' },
  { id: 'inv-02', name: 'Inverter 02', color: '#5edab7' },
];

const kpis: Kpi[] = [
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
    tag: 'latest',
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
    tag: 'latest',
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
    tag: 'latest',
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
    tag: 'latest',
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
    tag: 'latest',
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
    tag: 'latest',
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
    showAverage: true,
    tag: 'latest',
    details: [
      'Conservative ranges are usually above 70 %; values below 60 % mean the inverter is ageing faster than planned.',
      'Latest state shows about three quarters of the design life remaining.',
      'The calculation method is: remaining useful life from thermal cycling and load history ÷ design life.',
    ],
  },
];

/** The design's charts end on Dec 16. */
export const INVERTER_END_DATE = new Date(Date.UTC(2025, 11, 16));

export const inverterAnalytics: AnalyticsConfig = {
  title: 'Inverter Analytics',
  entityNoun: 'inverter',
  entities: inverters,
  kpis,
  trends: makeTrends(kpis, inverters),
  detailsTitle: 'KPI Details',
  tagStyle: 'badge',
  endDate: INVERTER_END_DATE,
  dateControl: 'range',
  defaultRange: 90,
  route: '#/inverter',
  devKpi: 'lifetime',
  breakdown: {
    title: 'Inverter Online (Latest)',
    axisTitle: 'Availability states',
    unit: 'h',
    // Bar colours and order from the design; the legend lists them as Operational, Error, Inactive, Offline.
    states: [
      { state: 'Operational', color: 'var(--primary)' },
      { state: 'Offline', color: 'var(--sky-600)' },
      { state: 'Inactive', color: 'var(--sky-300)' },
      { state: 'Error', color: 'var(--foreground)' },
    ],
    legend: ['Operational', 'Error', 'Inactive', 'Offline'],
    // Hours per state over the last 10 days (bar lengths measured from the design).
    values: {
      'inv-01': { Operational: 180, Offline: 10, Inactive: 5, Error: 10 },
      'inv-02': { Operational: 185, Offline: 8, Inactive: 7, Error: 12 },
    },
  },
};
