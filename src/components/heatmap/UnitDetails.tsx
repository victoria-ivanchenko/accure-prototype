import type { ReactNode } from 'react';
import { formatPercent, socColor, socOffset, type Status, type Unit } from '../../data/heatmap';
import { heatmapAsset } from './icons';

export function StatusChip({ status }: { status: Status }) {
  return <span className={`status-chip status-chip--${status.toLowerCase()}`}>{status}</span>;
}

/** Ten 2 × 12 bars, one per 10 %. */
function SocBars({ value, color }: { value: number; color: string }) {
  const filled = Math.round(value / 10);
  return (
    <span className="soc-bars" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} style={i < filled ? { background: color } : undefined} />
      ))}
    </span>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="unit-details__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

type UnitDetailsProps = {
  unit: Unit;
  status: Status;
  /** The popover's title; with it the first section also shows the status. */
  heading?: ReactNode;
};

/** Logs, performance and specifications of a unit: the Systems panel's expanded row and the cell popover. */
export function UnitDetails({ unit, status, heading }: UnitDetailsProps) {
  const color = socColor[status];
  const offset = socOffset(unit);

  return (
    <div className="unit-details">
      <section className="unit-details__section">
        {heading}
        <dl>
          {heading && (
            <Row label="Status">
              <StatusChip status={status} />
            </Row>
          )}
          <Row label="Logs">
            <a className="unit-details__logs" href="#/events">
              {unit.logs} log {unit.logs === 1 ? 'entry' : 'entries'}
              <img src={heatmapAsset('external-link.svg')} alt="" width={16} height={16} />
            </a>
          </Row>
        </dl>
      </section>

      <section className="unit-details__section">
        <h3>Performance</h3>
        <dl>
          <Row label="Accure SOC">
            <span style={{ color }}>{formatPercent(unit.accureSoc)}</span>
            <SocBars value={unit.accureSoc} color={color} />
          </Row>
          <Row label="BMS SOC">
            <span style={{ color }}>{formatPercent(unit.bmsSoc)}</span>
            <SocBars value={unit.bmsSoc} color={color} />
          </Row>
          <Row label="SOC Offset">
            <span style={{ color: Math.abs(offset) > 5 ? 'var(--red-500)' : 'var(--soc-good)' }}>{formatPercent(offset, true)}</span>
          </Row>
        </dl>
      </section>

      <section className="unit-details__section">
        <h3>Specifications</h3>
        <dl>
          {unit.specs.map(([label, value]) => (
            <Row key={label} label={label}>
              {value}
            </Row>
          ))}
        </dl>
      </section>
    </div>
  );
}
