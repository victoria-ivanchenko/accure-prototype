import type { ReactNode } from 'react';
import type { Status } from '../../data/status';
import { systemsAsset } from './icons';
import './Systems.css';

export function StatusChip({ status }: { status: Status }) {
  return <span className={`status-chip status-chip--${status.toLowerCase()}`}>{status}</span>;
}

/** A percentage with its ten 2 × 12 bars, one per 10 %. */
export function ScoreBars({ value, color, label }: { value: number; color: string; label: string }) {
  const filled = Math.round(value / 10);
  return (
    <>
      <span style={{ color }}>{label}</span>
      <span className="soc-bars" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={i < filled ? { background: color } : undefined} />
        ))}
      </span>
    </>
  );
}

/** "0 log entries ↗": opens the Event Logs screen. */
export function LogsLink({ count }: { count: number }) {
  return (
    <a className="details__logs" href="#/events">
      {count} log {count === 1 ? 'entry' : 'entries'}
      <img src={systemsAsset('external-link.svg')} alt="" width={16} height={16} />
    </a>
  );
}

export type DetailSection = { title?: string; rows: [label: string, value: ReactNode][] };

/** Bordered sections of label / value rows; `heading` goes on top of the first one. */
export function DetailSections({ sections, heading }: { sections: DetailSection[]; heading?: ReactNode }) {
  return (
    <div className="details">
      {sections.map((section, i) => (
        <section key={section.title ?? i} className="details__section">
          {i === 0 && heading}
          {section.title && <h3>{section.title}</h3>}
          <dl>
            {section.rows.map(([label, value]) => (
              <div key={label} className="details__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
