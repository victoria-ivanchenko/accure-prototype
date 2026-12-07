import { useState, type ReactNode } from 'react';
import { systemLogs, type Alert } from '../../data/alerts';
import { alertsAsset } from './icons';
import { StackTemperatureChart } from './StackTemperatureChart';
import './AlertOverview.css';

type SectionProps = { title: string; defaultOpen?: boolean; className?: string; children?: ReactNode };

/** Collapsible panel section; also used by the Tickets details panel. */
export function Section({ title, defaultOpen = false, className, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `overview-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <section className={`overview-section${className ? ` ${className}` : ''}`}>
      <h3 className="overview-section__heading">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id}>
          <span>{title}</span>
          <img src={alertsAsset(open ? 'section-open.svg' : 'section-closed.svg')} alt="" width={16} height={16} />
        </button>
      </h3>
      {open && (
        <div className="overview-section__body" id={id}>
          {children ?? <p className="overview-empty">Nothing to show yet.</p>}
        </div>
      )}
    </section>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="overview-card overview-rows">
      {rows.map(([label, value], i) => (
        <div key={`${label}-${i}`} className="overview-rows__row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type AlertOverviewProps = { alert: Alert; onClose: () => void; onCreateTicket: () => void; ticketCreated: boolean };

export function AlertOverview({ alert, onClose, onCreateTicket, ticketCreated }: AlertOverviewProps) {
  return (
    <aside className="overview" aria-labelledby="overview-title">
      <header className="overview__header">
        <h2 className="overview__title" id="overview-title">
          <span>{alert.title}</span>
          <span>{alert.system}</span>
        </h2>
        <button type="button" className="overview__close" onClick={onClose} aria-label="Close alert overview">
          <img src={alertsAsset('panel-close.svg')} alt="" width={16} height={16} />
        </button>
      </header>

      <Section title="Root Cause and Proposed Fix" defaultOpen>
        <div className="overview-callout overview-callout--issue">
          <h4>Detected issue</h4>
          <p>
            One temperature sensor in stack 3 shows elevated temperatures. This indicates an issue with the given sensor that
            might lead to a mid term inverter shutdown.
          </p>
        </div>
        <div className="overview-callout overview-callout--fix">
          <div className="overview-callout__head">
            <h4>Open SMA Service Ticket to replace stack 3</h4>
            <span className={`overview-badge${ticketCreated ? ' overview-badge--done' : ''}`}>{ticketCreated ? 'Created' : 'ToDo'}</span>
          </div>
          <p>
            Assigned: {ticketCreated ? 'SMA Service' : 'n/a'}
            <br />
            Created: {ticketCreated ? 'today' : 'not yet created'}
          </p>
        </div>
      </Section>

      <div className="overview-card overview-chart">
        <StackTemperatureChart title="Elevated Stack Temperature" />
      </div>

      <Section title="Details" defaultOpen>
        <Rows
          rows={[
            ['Identification number', '31 4558.156 126AB'],
            ['Issue detected', 'May 18, 2026'],
            ['Severity', alert.status],
            ['Impact', 'Inverter unavailable'],
            ['Estimated downtime', '1 month'],
          ]}
        />
      </Section>

      <Section title="System logs" defaultOpen>
        <div className="overview-card overview-logs">
          <p className="overview-logs__title">Recent logs available (17)</p>
          <dl className="overview-rows">
            {systemLogs.map((log, i) => (
              <div key={i} className="overview-rows__row">
                <dt>{log}</dt>
                <dd>2025-08-25</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section title="Similar alerts" />
      <Section title="Downloads" />
      <Section title="Open in other..." />

      <div className="overview__footer">
        <button type="button" className="overview__cta" onClick={onCreateTicket} disabled={ticketCreated}>
          {ticketCreated ? 'Ticket created' : 'Create Ticket'}
        </button>
      </div>
    </aside>
  );
}
