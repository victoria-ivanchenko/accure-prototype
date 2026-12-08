import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { axes, dateTicks, formatTick, formatValue, END, POINTS, START, timeOf, type Series } from '../../data/explorer';
import type { Unit } from '../../data/power';
import { formatDate } from '../../data/analytics';
import { explorerAsset } from './icons';
import './ExplorerChart.css';

export type ChartType = 'line' | 'scatter' | 'bar';

const chartTypes: { type: ChartType; label: string; icon: string }[] = [
  { type: 'line', label: 'Line chart', icon: 'chart-line.svg' },
  { type: 'scatter', label: 'Scatter chart', icon: 'chart-scatter.svg' },
  { type: 'bar', label: 'Bar chart', icon: 'chart-bar.svg' },
];

// Geometry from the design's "Chart geometry" (1034 × 300): plot from x 68 to W − 182, y 8 to 262.
const H = 300;
const TOP = 8;
const BOTTOM = 262;
const LEFT = 68;
const AXIS_GAP = 80;
/** Axis title colours by position: left, first right, second right. */
const axisColors = ['var(--accent-foreground)', '#334155', 'var(--accent)'];
const dashes = { dashed: '6 4', dotted: '2 3' };

type ExplorerChartProps = {
  series: Series[];
  units: Unit[];
  systems: number;
  /** The unit the user tried to add without a free axis, if any. */
  blockedUnit: Unit | null;
  /** The top bar date, marked on the time axis. */
  markedDate: Date;
};

/** "Plot 1" card: chart type switch, the no-free-axis alert, the chart and its legend. */
export const ExplorerChart = forwardRef<SVGSVGElement, ExplorerChartProps>(function ExplorerChart(
  { series, units, systems, blockedUnit, markedDate },
  svgRef,
) {
  const [type, setType] = useState<ChartType>('line');
  const [focused, setFocused] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [cursor, setCursor] = useState<number | null>(null);
  const [width, setWidth] = useState(1034);
  const boxRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(320, Math.round(entry.contentRect.width))));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Forget legend state for series that are no longer plotted.
  useEffect(() => {
    const ids = new Set(series.map((s) => s.id));
    setHidden((prev) => new Set([...prev].filter((id) => ids.has(id))));
    setFocused((f) => (f && ids.has(f) ? f : null));
  }, [series]);

  const rightAxes = Math.max(0, units.length - 1);
  const right = width - (rightAxes ? 22 + rightAxes * AXIS_GAP : 16);
  const x = (time: number) => LEFT + ((time - START) / (END - START)) * (right - LEFT);
  const y = (value: number, unit: Unit) => {
    const [lo, hi] = axes[unit].domain;
    return BOTTOM - ((value - lo) / (hi - lo)) * (BOTTOM - TOP);
  };
  const axisX = (i: number) => (i === 0 ? LEFT : right + (i - 1) * AXIS_GAP);
  const narrow = right - LEFT < 520;

  const visible = series.filter((s) => !hidden.has(s.id));
  const focusedUnit = series.find((s) => s.id === focused)?.unit;
  const dim = (s: Series) => focused !== null && s.id !== focused;

  const title = units.length
    ? `Plot 1 - ${units.map((u) => axes[u].title).join(', ')} (${systems} system${systems === 1 ? '' : 's'})`
    : 'Plot 1';

  const indexAt = (clientX: number) => {
    const svg = (svgRef as React.RefObject<SVGSVGElement>).current;
    if (!svg) return null;
    const box = svg.getBoundingClientRect();
    const px = ((clientX - box.left) / box.width) * width;
    if (px < LEFT - 4 || px > right + 4) return null;
    const time = START + ((px - LEFT) / (right - LEFT)) * (END - START);
    return Math.max(0, Math.min(POINTS - 1, Math.round(((time - START) / (END - START)) * (POINTS - 1))));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -POINTS, End: POINTS };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setCursor((c) => Math.max(0, Math.min(POINTS - 1, (c ?? (event.key === 'ArrowLeft' ? POINTS : -1)) + moves[event.key])));
  };

  const barWidth = Math.max(1, ((right - LEFT) / POINTS - 2) / Math.max(1, visible.length));
  const marked = markedDate.getTime();

  const plot = (s: Series) => {
    const common = { className: `explorer-chart__series${dim(s) ? ' is-dim' : ''}`, key: s.id };
    if (type === 'line') {
      const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(timeOf(i)).toFixed(1)} ${y(v, s.unit).toFixed(1)}`).join('');
      return <path {...common} d={d} fill="none" stroke={s.color} strokeWidth={2} strokeDasharray={s.dash ? dashes[s.dash] : undefined} strokeLinejoin="round" />;
    }
    if (type === 'scatter') {
      return (
        <g {...common} fill={s.color}>
          {s.values.map((v, i) => (
            <circle key={i} cx={x(timeOf(i))} cy={y(v, s.unit)} r={s.dash ? 2 : 2.5} fillOpacity={s.dash ? 0.6 : 1} />
          ))}
        </g>
      );
    }
    const slot = visible.indexOf(s);
    return (
      <g {...common} fill={s.color} fillOpacity={s.dash ? 0.55 : 0.9}>
        {s.values.map((v, i) => {
          const top = y(v, s.unit);
          const left = x(timeOf(i)) - (barWidth * visible.length) / 2 + slot * barWidth;
          return <rect key={i} x={left} y={top} width={barWidth} height={Math.max(0, BOTTOM - top)} />;
        })}
      </g>
    );
  };

  return (
    <section className="explorer-chart" aria-labelledby="explorer-plot-title">
      <header className="explorer-chart__head">
        <h2 id="explorer-plot-title">{title}</h2>
        <div className="explorer-chart__types" role="group" aria-label="Chart type">
          {chartTypes.map((t) => (
            <button key={t.type} type="button" aria-pressed={type === t.type} aria-label={t.label} onClick={() => setType(t.type)}>
              <img src={explorerAsset(t.icon)} alt="" width={16} height={16} />
            </button>
          ))}
        </div>
      </header>

      {blockedUnit && (
        <p className="explorer-chart__alert" role="alert">
          <img src={explorerAsset('alert-triangle.svg')} alt="" width={16} height={16} />
          <strong>No free axis.</strong>
          <span>
            This chart already uses all three — {units.join(', ')}. Deselect a parameter to make room for {axes[blockedUnit].title}.
          </span>
        </p>
      )}

      <div className="explorer-chart__plot" ref={boxRef}>
        {series.length === 0 ? (
          <p className="explorer-chart__empty">Select a parameter in the Parameters panel to plot it.</p>
        ) : (
          <svg
            ref={svgRef}
            width={width}
            height={H}
            viewBox={`0 0 ${width} ${H}`}
            tabIndex={0}
            role="img"
            aria-label={`${title}. Use the left and right arrow keys to read the values.`}
            onPointerMove={(e) => setCursor(indexAt(e.clientX))}
            onPointerLeave={() => setCursor(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setCursor(null)}
          >
            <rect width={width} height={H} fill="#fff" />
            <g className="explorer-chart__grid">
              {[0, 1, 2, 3, 4].map((i) => {
                const gy = BOTTOM - (i * (BOTTOM - TOP)) / 4;
                return <line key={`h${i}`} x1={LEFT} x2={right} y1={gy} y2={gy} />;
              })}
              {dateTicks.map((t) => (
                <line key={`v${t}`} x1={x(t)} x2={x(t)} y1={TOP} y2={BOTTOM} />
              ))}
            </g>

            {units.map((unit, i) => {
              const axis = axes[unit];
              const ax = axisX(i);
              const faded = focusedUnit !== undefined && focusedUnit !== unit;
              const ticks = Array.from({ length: (axis.domain[1] - axis.domain[0]) / axis.step + 1 }, (_, k) => axis.domain[0] + k * axis.step);
              const titleX = i === 0 ? 14 : ax + (i === 1 ? 54 : 56);
              return (
                <g key={unit} className={`explorer-chart__axis${faded ? ' is-dim' : ''}`}>
                  <line className="explorer-chart__axis-line" x1={ax} x2={ax} y1={TOP} y2={BOTTOM} />
                  {ticks.map((v) => (
                    <text key={v} x={i === 0 ? ax - 8 : ax + 8} y={y(v, unit)} textAnchor={i === 0 ? 'end' : 'start'} dominantBaseline="middle">
                      {v}
                    </text>
                  ))}
                  <text
                    className="explorer-chart__axis-title"
                    transform={`translate(${titleX} ${(TOP + BOTTOM) / 2}) rotate(-90)`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={axisColors[i]}
                  >
                    {axis.title}
                  </text>
                </g>
              );
            })}

            <g className="explorer-chart__dates">
              {dateTicks.map((t, i) =>
                narrow && i % 2 && i !== dateTicks.length - 1 ? null : (
                  <text key={t} x={x(t)} y={BOTTOM + 18} textAnchor={i === dateTicks.length - 1 && rightAxes === 0 ? 'end' : 'middle'}>
                    {formatTick(t)}
                  </text>
                ),
              )}
            </g>

            {marked >= START && marked <= END && (
              <g className="explorer-chart__marker">
                <line x1={x(marked)} x2={x(marked)} y1={TOP} y2={BOTTOM} />
                <title>{`Selected date: ${formatDate(markedDate)}`}</title>
              </g>
            )}

            {/* The focused series is drawn last, on top. */}
            {[...visible.filter((s) => !dim(s) && s.id !== focused), ...visible.filter(dim), ...visible.filter((s) => s.id === focused)].map(plot)}

            {cursor !== null && (
              <g className="explorer-chart__cursor">
                <line x1={x(timeOf(cursor))} x2={x(timeOf(cursor))} y1={TOP} y2={BOTTOM} />
                {visible.map((s) => (
                  <circle key={s.id} cx={x(timeOf(cursor))} cy={y(s.values[cursor], s.unit)} r={3.5} fill="#fff" stroke={s.color} strokeWidth={2} />
                ))}
              </g>
            )}
          </svg>
        )}

        {cursor !== null && visible.length > 0 && (
          <div
            className="explorer-chart__tooltip"
            style={
              x(timeOf(cursor)) > (LEFT + right) / 2
                ? { right: width - x(timeOf(cursor)) + 12 }
                : { left: x(timeOf(cursor)) + 12 }
            }
            aria-live="polite"
          >
            <strong>{new Date(timeOf(cursor)).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', timeZone: 'UTC' })}</strong>
            {visible.map((s) => (
              <span key={s.id} className={dim(s) ? 'is-dim' : undefined}>
                <i style={{ background: s.color }} />
                {s.name}
                <b>{formatValue(s.values[cursor], s.unit)}</b>
              </span>
            ))}
          </div>
        )}
      </div>

      {series.length > 0 && (
        <ul className="explorer-chart__legend" aria-label="Legend. Hover or focus an entry to highlight its line, click to hide or show it">
          {series.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={`${focused === s.id ? 'is-focused' : ''}${hidden.has(s.id) ? ' is-hidden' : ''}${focused && focused !== s.id ? ' is-dim' : ''}`}
                aria-pressed={!hidden.has(s.id)}
                onPointerEnter={() => setFocused(s.id)}
                onPointerLeave={() => setFocused(null)}
                onFocus={() => setFocused(s.id)}
                onBlur={() => setFocused(null)}
                onClick={() =>
                  setHidden((prev) => {
                    const next = new Set(prev);
                    if (next.has(s.id)) next.delete(s.id);
                    else next.add(s.id);
                    return next;
                  })
                }
              >
                <svg width={16} height={2} aria-hidden="true">
                  <line x1={0} x2={16} y1={1} y2={1} stroke={s.color} strokeWidth={2} strokeDasharray={s.dash === 'dashed' ? '5.1 5.8' : s.dash === 'dotted' ? '2 2' : undefined} />
                </svg>
                {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
});
