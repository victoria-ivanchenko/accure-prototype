import { useState } from 'react';
import { availability, availabilityLegend, availabilityStates, inverters, type AvailabilityState, type InverterId } from '../../data/inverter';

// Geometry of the design's "Inverter Online (Latest)" card (688 × 381).
const W = 688;
const H = 381;
const X0 = 90;
const X1 = 660;
const Y0 = 60;
const Y1 = 285;
const MAX = 240;
const BAR = 38;

type Hover = { inverter: InverterId; state: AvailabilityState; x: number; y: number } | null;

export function AvailabilityChart({ selected }: { selected: InverterId[] }) {
  const [hover, setHover] = useState<Hover>(null);
  const rows = inverters.filter((i) => selected.includes(i.id));
  const x = (v: number) => X0 + (v / MAX) * (X1 - X0);
  // Bars sit at the design's row positions.
  const rowY = (i: number) => [103, 211][i];
  const color = (state: AvailabilityState) => availabilityStates.find((s) => s.state === state)!.color;

  return (
    <section className="chart-card" aria-labelledby="availability-title">
      <header className="chart-card__title">
        <h2 id="availability-title">Inverter Online (Latest)</h2>
      </header>

      <svg className="chart-card__svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Hours per availability state and inverter">
        <g stroke="var(--chart-grid)">
          {[40, 80, 120, 160, 200, 240].map((t) => (
            <line key={t} x1={x(t)} x2={x(t)} y1={Y0} y2={Y1} />
          ))}
        </g>
        <g stroke="var(--neutral-200)">
          <line x1={X0} x2={X1} y1={Y1} y2={Y1} />
          <line x1={X0} x2={X0} y1={Y0} y2={Y1} />
        </g>
        <g className="chart-card__tick">
          {[0, 40, 80, 120, 160, 200, 240].map((t) => (
            <text key={t} x={x(t)} y={Y1 + 17} textAnchor="middle">
              {t}
            </text>
          ))}
        </g>
        <text className="chart-card__axis" x={(X0 + X1) / 2} y={Y1 + 39} textAnchor="middle">
          Availability states
        </text>
        <text className="chart-card__axis" transform={`translate(29 ${(Y0 + Y1) / 2}) rotate(-90)`} textAnchor="middle">
          System
        </text>

        {rows.map((inv, i) => {
          let start = 0;
          const y = rowY(i);
          return (
            <g key={inv.id}>
              <text className="chart-card__axis" x={X0 - 8} y={y + BAR / 2 + 4} textAnchor="end">
                {inv.name}
              </text>
              {availabilityStates.map(({ state }) => {
                const value = availability[inv.id][state];
                const left = x(start);
                start += value;
                return (
                  <rect
                    key={state}
                    x={left}
                    y={y}
                    width={x(start) - left}
                    height={BAR}
                    fill={color(state)}
                    opacity={hover && (hover.inverter !== inv.id || hover.state !== state) ? 0.55 : 1}
                    onPointerEnter={() => setHover({ inverter: inv.id, state, x: left, y })}
                    onPointerLeave={() => setHover(null)}
                  >
                    <title>{`${inv.name} · ${state}: ${value} h`}</title>
                  </rect>
                );
              })}
            </g>
          );
        })}
      </svg>

      {hover && (
        <div className="chart-tooltip" style={{ left: `${(Math.min(hover.x, X1 - 150) / W) * 100}%`, top: `${((hover.y + BAR + 6) / H) * 100}%` }} aria-hidden="true">
          <strong>{inverters.find((i) => i.id === hover.inverter)!.name}</strong>
          <span>
            <i style={{ background: color(hover.state) }} />
            {hover.state}: {availability[hover.inverter][hover.state]} h
          </span>
        </div>
      )}

      <ul className="chart-legend">
        {availabilityLegend.map((state) => (
          <li key={state} style={{ background: color(state) }}>
            {state}
          </li>
        ))}
      </ul>
    </section>
  );
}
