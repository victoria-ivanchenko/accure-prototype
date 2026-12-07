import { useState } from 'react';
import { dayOf, formatDay, formatKpi, type Entity, type Kpi } from '../../data/analytics';

// Geometry of the design's "Trend Analysis" card (688 × 381).
const W = 688;
const H = 381;
const X0 = 82;
const X1 = 650;
const Y0 = 79;
const Y1 = 311;
const TICKS = 7;

type TrendChartProps = {
  kpi: Kpi;
  entities: Entity[];
  /** 90 days per entity for this KPI. */
  trend: Record<string, number[]>;
  range: number;
  endDate: Date;
  selected: string[];
};

export function TrendChart({ kpi, entities, trend, range, endDate, selected }: TrendChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [min, max] = kpi.domain;
  const series = entities
    .filter((e) => selected.includes(e.id))
    .map((e) => ({ ...e, values: trend[e.id].slice(-range) }));

  const x = (i: number) => X0 + (range === 1 ? 0 : (i / (range - 1)) * (X1 - X0));
  const y = (v: number) => Y1 - ((v - min) / (max - min)) * (Y1 - Y0);

  // Ticks run back from the last day, the first one inset from the axis as in the design.
  const step = (range - 1) / (TICKS - 0.5);
  const ticks = Array.from({ length: TICKS }, (_, k) => Math.round(range - 1 - k * step)).reverse();
  const yTicks = [min, (min + max) / 2, max];

  const onMove = (event: React.PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setHover(Math.max(0, Math.min(range - 1, Math.round(ratio * (range - 1)))));
  };

  const tipLeft = hover === null ? 0 : Math.min(x(hover) + 12, X1 - 150);

  return (
    <section className="chart-card" aria-labelledby="trend-title">
      <header className="chart-card__title">
        <h2 id="trend-title">Trend Analysis</h2>
        <p>Last {range} Days</p>
      </header>

      <svg className="chart-card__svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${kpi.title} per entity over the last ${range} days`}>
        <g stroke="var(--chart-grid)">
          {yTicks.map((t) => (
            <line key={t} x1={X0} x2={X1} y1={y(t)} y2={y(t)} />
          ))}
          {ticks.map((t) => (
            <line key={t} x1={x(t)} x2={x(t)} y1={Y0} y2={Y1} />
          ))}
        </g>
        <g stroke="var(--neutral-200)">
          <line x1={X0} x2={X1} y1={Y1} y2={Y1} />
          <line x1={X0} x2={X0} y1={Y0} y2={Y1} />
        </g>

        <g className="chart-card__tick">
          {yTicks.map((t) => (
            <text key={t} x={X0 - 6} y={y(t) + 4} textAnchor="end">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          ))}
          {ticks.map((t) => (
            <text key={t} x={x(t)} y={Y1 + 17} textAnchor="middle">
              {formatDay(dayOf(t, range, endDate))}
            </text>
          ))}
        </g>
        <text className="chart-card__axis" transform={`translate(29 ${(Y0 + Y1) / 2}) rotate(-90)`} textAnchor="middle">
          {kpi.axisLabel}
        </text>

        {series.map((s) => (
          <polyline
            key={s.id}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeLinejoin="round"
            points={s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
          />
        ))}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={Y0} y2={Y1} stroke="var(--gray-400)" strokeDasharray="3 3" />
            {series.map((s) => (
              <circle key={s.id} cx={x(hover)} cy={y(s.values[hover])} r={4} fill="#fff" stroke={s.color} strokeWidth={2} />
            ))}
          </g>
        )}

        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>

      {hover !== null && (
        <div className="chart-tooltip" style={{ left: `${(tipLeft / W) * 100}%`, top: `${(Y0 / H) * 100}%` }} aria-hidden="true">
          <strong>{formatDay(dayOf(hover, range, endDate))}</strong>
          {series.map((s) => (
            <span key={s.id}>
              <i style={{ background: s.color }} />
              {s.name}: {formatKpi(kpi, s.values[hover])} {kpi.unit || kpi.title}
            </span>
          ))}
        </div>
      )}

      <ul className="chart-legend">
        {series.map((s) => (
          <li key={s.id} style={{ background: s.color }}>
            {s.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
