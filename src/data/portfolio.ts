// Mock data for the portfolio prototype. Values come from the Figma design.

export type Led = 'red' | 'yellow' | 'green';

export type Quantity = { value: string; unit?: string };

export type Enclosure = {
  id: string;
  name: string;
  live: boolean;
  availableEnergy: Quantity;
  stateOfCharge: Quantity;
  regainableEnergy: Quantity;
};

export type Station = {
  id: string;
  name: string;
  led: Led;
  unitsReporting: string;
  throughputIn: Quantity;
  throughputOut: Quantity;
  warnings: number;
  insights: number;
  enclosures: Enclosure[];
};

export type Plant = {
  id: string;
  name: string;
  capacity: string;
  led: Led;
  tags: string[];
  unitsTag: string;
  stations: Station[];
};

const mwh = (value: string): Quantity => ({ value, unit: 'MWh' });

const enclosures = (stationId: string): Enclosure[] =>
  [1, 2, 3].map((n) => ({
    id: `${stationId}-be${n}`,
    name: `Battery Enclosure ${n}`,
    live: true,
    availableEnergy: mwh('0.48'),
    stateOfCharge: mwh('0.48'),
    regainableEnergy: mwh('0.48'),
  }));

const stations = (plantId: string): Station[] => [
  {
    id: `${plantId}-s1`,
    name: 'Sub Station 1',
    led: 'green',
    unitsReporting: '20/20',
    throughputIn: mwh('0.48'),
    throughputOut: mwh('0.48'),
    warnings: 5,
    insights: 5,
    enclosures: enclosures(`${plantId}-s1`),
  },
  {
    id: `${plantId}-s2`,
    name: 'Sub Station 2',
    led: 'yellow',
    unitsReporting: '18/20',
    throughputIn: mwh('0.48'),
    throughputOut: mwh('0.48'),
    warnings: 5,
    insights: 5,
    enclosures: enclosures(`${plantId}-s2`),
  },
  {
    id: `${plantId}-s3`,
    name: 'Sub Station 3',
    led: 'yellow',
    unitsReporting: '17/30',
    throughputIn: { value: '1.4 MW' },
    throughputOut: { value: '0.5 MW' },
    warnings: 5,
    insights: 5,
    enclosures: enclosures(`${plantId}-s3`),
  },
];

export const plants: Plant[] = [
  {
    id: 'plant-a',
    name: 'Plant A',
    capacity: '(1.5 GW)',
    led: 'red',
    tags: ['Outshoorn, 2:34pm CET', 'PV → GRID'],
    unitsTag: '42/70 Units reporting',
    stations: stations('plant-a'),
  },
  {
    id: 'plant-b',
    name: 'Plant B',
    capacity: '(500 MW)',
    led: 'yellow',
    tags: ['Outshoorn, 2:34pm CET', 'PV → GRID'],
    unitsTag: '42/70 Units reporting',
    stations: stations('plant-b'),
  },
  {
    id: 'plant-c',
    name: 'Plant C',
    capacity: '(1.5 GW)',
    led: 'green',
    tags: ['Outshoorn, 2:34pm CET', 'PV → GRID'],
    unitsTag: '42/70 Units reporting',
    stations: stations('plant-c'),
  },
];

/** Tags shown after the units tag (Plant A also feeds a battery). */
export const extraTags: Record<string, string[]> = {
  'plant-a': ['PV → BESS'],
};

export const performanceMetrics: { label: string; value: string }[] = [
  { label: 'Throughput in (Today)', value: '56.2 MWh' },
  { label: 'Throughput out (Today)', value: '56.2 MWh' },
  { label: 'Data Reception Rate (Today)', value: '98.5%' },
  // Battery figures agree: 412.6 of 606.7 MWh stored is 68 % SoC, leaving 194.1 MWh to recharge.
  { label: 'Available energy', value: '412.6 MWh' },
  { label: 'State of charge (SoC)', value: '68%' },
  { label: 'Regainable energy', value: '194.1 MWh' },
  { label: 'Ambient Temperature', value: '25.3  °C' },
  { label: 'Solar irradiance', value: '2057 W/m2' },
];

export const unitsLive = {
  summary: '66/70 Units Live',
  timestamp: '2:30 PM 22.09.2026',
  missing: [
    { id: 'INV-0304', since: '10 AM 22.09.2026' },
    { id: 'INV-0458', since: '10 AM 22.09.2026' },
    { id: 'INV-0205', since: '10 AM 22.09.2026' },
    { id: 'INV-0311', since: '10 AM 22.09.2026' },
  ],
};

export type AppNotification = { id: string; ticket: string; time: string; read: boolean };

export const initialNotifications: AppNotification[] = [
  { id: 'n1', ticket: 'Ticket name', time: '1 hour ago', read: false },
  { id: 'n2', ticket: 'Ticket name', time: '3 hours ago', read: false },
  { id: 'n3', ticket: 'Ticket name', time: '3 hours ago', read: true },
  { id: 'n4', ticket: 'Ticket name', time: '3 hours ago', read: true },
  { id: 'n5', ticket: 'Ticket name', time: '3 hours ago', read: true },
  { id: 'n6', ticket: 'Ticket name', time: '3 hours ago', read: true },
];

export const deviceMetadata = {
  category: 'Sunny Central DC Coupling',
  name: 'Sunny Central Hybrid DC Coupling 10.177.1.137',
  serial: 'Seriennummer: 180501076',
  rows: [
    ['Gerätename', 'Sunny Central Hybrid DC Coupling 10.177.1.137'],
    ['Produkt', 'SC 2500-EV-10'],
    ['Produktgruppe', 'Zentral-Wechselrichter'],
    ['Hersteller', 'SMA'],
    ['Datum der Erstinbetriebnahme', '07.03.2025'],
    ['Ende der Garantielaufzeit', '-'],
    ['Batteriekapazität', '1.554.568,5 Wh'],
    ['Kommunikationsprotokoll', 'Modbus'],
    ['IP-Adresse', '10.177.1.137'],
    ['Firmware-Version', '10.03.13.R'],
  ] as [string, string][],
};
