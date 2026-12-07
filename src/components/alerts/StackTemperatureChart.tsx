import { alertsAsset } from './icons';

/*
 * Chart from the design, rebuilt from its exported layers. Positions are the
 * design's own insets (top right bottom left, as % of the 367×247 plot) so the
 * exported line SVGs land exactly where they were drawn.
 */
type Inset = [number, number, number, number];
const inset = ([t, r, b, l]: Inset) => ({ inset: `${t}% ${r}% ${b}% ${l}%` });

const grid: { inset: Inset; tone: 'light' | 'strong' }[] = [
  { inset: [13.12, -8.01, 86.44, 8.81], tone: 'light' },
  { inset: [39.36, -8.01, 60.2, 8.81], tone: 'light' },
  { inset: [65.6, -8.01, 33.96, 8.81], tone: 'strong' },
  { inset: [91.84, -8.01, 7.73, 8.81], tone: 'light' },
];

const yLabels: { text: string; inset: Inset }[] = [
  { text: '20', inset: [10.06, 92.37, 83.82, -0.59] },
  { text: '10', inset: [36.3, 92.37, 57.58, -0.59] },
  { text: '0', inset: [62.54, 92.37, 31.34, -0.59] },
  { text: '-10', inset: [88.78, 92.37, 5.1, -0.59] },
];

const xLabels: { text: string; inset: Inset }[] = [
  { text: 'Feb', inset: [99.71, 85.32, -5.83, 2.94] },
  { text: 'Mar', inset: [99.71, 65.48, -5.83, 22.78] },
  { text: 'Apr', inset: [99.71, 45.64, -5.83, 42.62] },
  { text: 'Jun', inset: [99.71, 25.8, -5.83, 62.46] },
  { text: 'Jul', inset: [99.71, 5.96, -5.83, 82.3] },
  { text: 'Aug', inset: [99.71, -13.88, -5.83, 102.14] },
];

// Each series: measured (solid) then forecast (dashed); the inner offset is the stroke bleed.
const lines: { file: string; inset: Inset; bleed: string }[] = [
  { file: 'at-solid', inset: [64.22, 31.67, 32.47, 8.81], bleed: '-7.96% -0.3%' },
  { file: 'at-dashed', inset: [63.87, -8.01, 32.98, 68.33], bleed: '-8.35% -0.45%' },
  { file: 'bt-solid', inset: [63.74, 31.67, 33.36, 8.81], bleed: '-9.08% -0.3%' },
  { file: 'bt-dashed', inset: [63.75, -8.01, 33.25, 68.33], bleed: '-8.75% -0.45%' },
  { file: 'bb-solid', inset: [64.16, 31.67, 32.52, 8.81], bleed: '-7.92% -0.3%' },
  { file: 'bb-dashed', inset: [64.63, -8.01, 32.38, 68.33], bleed: '-8.81% -0.45%' },
  { file: 'cb-solid', inset: [63.58, 31.67, 33.17, 8.81], bleed: '-8.1% -0.3%' },
  { file: 'cb-dashed', inset: [63.69, -8.01, 33.09, 68.33], bleed: '-8.18% -0.45%' },
  { file: 'ct-solid', inset: [63.53, 31.67, 33.05, 8.81], bleed: '-7.7% -0.3%' },
  { file: 'ct-dashed', inset: [63.98, -8.01, 32.78, 68.33], bleed: '-8.14% -0.45%' },
  { file: 'ab-solid', inset: [57.86, 31.67, 33.33, 8.81], bleed: '-3.91% -0.39%' },
  { file: 'ab-dashed', inset: [19.28, -8.01, 42.13, 68.33], bleed: '-0.89% -0.58%' },
];

const legend = [
  [
    { label: 'IGBT AT', color: '#005088' },
    { label: 'IGBT AB', color: '#e6001d' },
  ],
  [
    { label: 'IGBT BT', color: '#334155' },
    { label: 'IGBT BB', color: '#0284c7' },
  ],
  [
    { label: 'IGBT CT', color: '#38bdf8' },
    { label: 'IGBT CB', color: '#64748b' },
  ],
];

export function StackTemperatureChart({ title }: { title: string }) {
  return (
    <figure className="stack-chart">
      <figcaption className="stack-chart__title">{title}</figcaption>
      <div
        className="stack-chart__plot"
        role="img"
        aria-label="Stack temperature in °C from February to August. All six IGBT sensors stay near 0 °C until an anomaly in May, after which IGBT AB rises and is forecast to reach about 18 °C by August."
      >
        <div className="stack-chart__forecast-bg" style={inset([7.87, -8.01, 2.92, 68.33])} />
        {grid.map((g) => (
          <div key={g.inset[0]} className={`stack-chart__grid stack-chart__grid--${g.tone}`} style={inset(g.inset)} />
        ))}
        <div className="stack-chart__axis" style={inset([7.87, 90.9, 2.92, 8.81])} />
        <div className="stack-chart__marker" style={inset([7.87, 38.46, 2.92, 61.25])} />

        {yLabels.map((l) => (
          <span key={l.text} className="stack-chart__label stack-chart__label--y" style={inset(l.inset)}>{l.text}</span>
        ))}
        {xLabels.map((l) => (
          <span key={l.text} className="stack-chart__label stack-chart__label--x" style={inset(l.inset)}>{l.text}</span>
        ))}
        <span className="stack-chart__axis-title" style={inset([107.58, -8.01, -13.7, 8.81])}>Time</span>
        <span className="stack-chart__label" style={inset([1.75, 95.3, 92.13, 0])}>[°C]</span>
        <span className="stack-chart__forecast" style={inset([7.87, 8.03, 85.13, 80.23])}>Forecast</span>
        <span className="stack-chart__anomaly" style={inset([19.21, 38.45, 45.87, 57.43])}>
          <span>Anomaly detected</span>
        </span>

        {lines.map((line) => (
          <div key={line.file} className="stack-chart__line" style={inset(line.inset)}>
            <img src={alertsAsset(`chart-igbt-${line.file}.svg`)} alt="" style={{ inset: line.bleed }} />
          </div>
        ))}

        <div className="stack-chart__legend" style={inset([11.67, 50.73, 64.44, 11.98])}>
          {legend.map((row, i) => (
            <div key={i} className="stack-chart__legend-row">
              {row.map((item) => (
                <span key={item.label} className="stack-chart__legend-item">
                  <span className="stack-chart__swatch" style={{ background: item.color }} />
                  {item.label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
