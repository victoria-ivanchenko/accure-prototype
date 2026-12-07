// Battery screen (Figma section "BESS v1", frame "Energy", node 14051:18420). Sample data.
import { makeTrends, type AnalyticsConfig, type Entity, type Kpi } from './analytics';

const plants: Entity[] = [
  // Line and legend colours come from the design's trend chart.
  { id: 'plant-a', name: 'Plant A', color: 'var(--accent-foreground)' },
  { id: 'plant-b', name: 'Plant B', color: '#000' },
];

const kpis: Kpi[] = [
  {
    key: 'availableEnergy',
    title: 'Available Energy',
    unit: 'MWh',
    decimals: 0,
    stats: [['Min', '176 MWh'], ['Max', '190 MWh']],
    latest: { 'plant-a': 192, 'plant-b': 176 },
    tag: 'NOW',
    noise: 6,
    domain: [0, 300],
    axisLabel: 'Available Energy (MWh)',
    details: [
      'Available power trending +5.6% over last 30 days',
      'All containers operating above 95% of target capacity',
      'Site A Container 3 shows highest performance at 26.1 MWh',
    ],
  },
  {
    key: 'socImbalance',
    title: 'SOC Imbalance',
    unit: '%',
    decimals: 1,
    stats: [['Min', '5%'], ['Max', '19.0%']],
    latest: { 'plant-a': 12.5, 'plant-b': 9.5 },
    tag: 'NOW',
    noise: 1.5,
    domain: [0, 25],
    axisLabel: 'SOC Imbalance (%)',
    details: [
      'SOC imbalance is the spread between the fullest and the emptiest rack of a container.',
      'Values above 15% limit the usable energy: rebalancing is recommended at the next idle window.',
      'Plant A shows a higher imbalance than Plant B.',
    ],
  },
  {
    key: 'socOffset',
    title: 'SOC Offset',
    unit: '%',
    decimals: 1,
    stats: [['Min', '5%'], ['Max', '19.0%']],
    latest: { 'plant-a': 9, 'plant-b': 7 },
    tag: 'NOW',
    noise: 1.2,
    domain: [0, 25],
    axisLabel: 'SOC Offset (%)',
    details: [
      'SOC offset is the difference between the BMS state of charge and the ACCURE estimate.',
      'Offsets above 10% mean the BMS needs a recalibration through a full charge.',
      'Both plants stay below the recalibration threshold.',
    ],
  },
  {
    key: 'soh',
    title: 'State of Health',
    unit: '%',
    decimals: 1,
    stats: [],
    latest: { 'plant-a': 93.4, 'plant-b': 92.6 },
    tag: 'NOW',
    noise: 0.2,
    domain: [85, 100],
    axisLabel: 'State of Health (%)',
    details: [
      'State of health is the remaining capacity compared with the nameplate capacity.',
      'Ageing follows the expected curve for LFP cells at this cycle count.',
      'No container needs an augmentation in the next 12 months.',
    ],
  },
  {
    key: 'inactiveUnits',
    title: 'Inactive Units',
    unit: '%',
    decimals: 1,
    stats: [],
    latest: { 'plant-a': 6, 'plant-b': 4 },
    tag: 'NOW',
    noise: 1,
    domain: [0, 15],
    axisLabel: 'Inactive Units (%)',
    details: [
      'Inactive units are racks that are tripped or switched off and do not take part in dispatch.',
      'Plant A has more inactive racks: check the open tickets for the tripped ones.',
      'Each inactive rack lowers the available energy of its container.',
    ],
  },
  {
    key: 'rte',
    title: 'Round Trip Efficiency',
    unit: '%',
    decimals: 1,
    stats: [['Min', '86%'], ['Max', '92%']],
    latest: { 'plant-a': 88, 'plant-b': 86 },
    tag: 'NOW',
    noise: 0.8,
    domain: [80, 95],
    axisLabel: 'Round Trip Efficiency (%)',
    details: [
      'Round trip efficiency is the discharged energy divided by the charged energy, auxiliaries included.',
      'Efficiency drops on hot days because of the cooling load.',
      'Both plants stay within the 85–92% range expected for this system.',
    ],
  },
  {
    key: 'efc',
    title: 'Equivalent Full Cycles',
    unit: '',
    decimals: 0,
    stats: [['Total', '244 EFC']],
    latest: { 'plant-a': 8, 'plant-b': 6 },
    tag: 'SUM',
    noise: 1.5,
    domain: [0, 12],
    axisLabel: 'Equivalent Full Cycles per day',
    details: [
      'Equivalent full cycles add up the throughput as a number of full charge and discharge cycles.',
      'The warranty allows 365 cycles per year: the plants are on track.',
      'Plant A cycles more than Plant B because it takes more of the dispatch.',
    ],
  },
];

export const batteryAnalytics: AnalyticsConfig = {
  title: 'Battery',
  entityNoun: 'plant',
  entities: plants,
  kpis,
  trends: makeTrends(kpis, plants, 61),
  detailsTitle: 'Key Insights & Recommendations',
  tagStyle: 'pill',
  // The design's date button shows Nov 9, 2025 and the trend card "Last 30 Days".
  endDate: new Date(Date.UTC(2025, 10, 9)),
  dateControl: 'date',
  defaultRange: 30,
  route: '#/battery',
  breakdown: {
    title: 'Available Energy',
    axisTitle: 'Energy in MWh',
    unit: 'MWh',
    // Segment order and colours from the design's bars; the legend lists them in another order.
    states: [
      { state: 'Available Energy', color: 'var(--primary)' },
      { state: 'Imbalance', color: 'var(--sky-600)' },
      { state: 'Tripped Energy', color: 'var(--sky-300)' },
      { state: 'Irreversible Energy Loss', color: 'var(--foreground)' },
    ],
    legend: ['Available Energy', 'Irreversible Energy Loss', 'Tripped Energy', 'Imbalance'],
    // Bar lengths measured from the design.
    values: {
      'plant-a': { 'Available Energy': 180, Imbalance: 10, 'Tripped Energy': 5, 'Irreversible Energy Loss': 10 },
      'plant-b': { 'Available Energy': 185, Imbalance: 8, 'Tripped Energy': 7, 'Irreversible Energy Loss': 12 },
    },
  },
};
