import { useId, type ReactNode } from 'react';
import { assignees, fixCategories, priorities, ticketStates, type Ticket } from '../../data/tickets';
import { Section } from '../alerts/AlertOverview';
import { alertsAsset } from '../alerts/icons';
import '../alerts/AlertOverview.css';
import './TicketDetails.css';

const nextSteps = [
  'Schedule on-site inspection',
  'Document current system status and error conditions',
  'Escalate to senior technician immediately',
  'Update task progress and estimated completion time',
];

const resources: [string, string][] = [
  ['Skill Level', 'Electrical'],
  ['Work Type', 'Physical On-site'],
  ['Est. Duration', '2-4 hours'],
  ['Tools', 'Safety equipment, PPE'],
];

function Field({ label, alt, children }: { label: string; alt?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="ticket-field">
      <label htmlFor={id} className={`ticket-field__label${alt ? ' ticket-field__label--alt' : ''}`}>
        {label}
      </label>
      {children(id)}
    </div>
  );
}

function Select<T extends string>({ id, value, options, onChange }: { id: string; value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return (
    <select id={id} className="ticket-control ticket-control--select" value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

function Hours({ id, value, onChange }: { id: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="ticket-control ticket-control--hours">
      <input
        id={id}
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      />
      <span aria-hidden="true">Hours</span>
    </div>
  );
}

type TicketDetailsProps = {
  ticket: Ticket;
  onChange: (patch: Partial<Ticket>) => void;
  onClose: () => void;
  serviceTicketCreated: boolean;
  onCreateServiceTicket: () => void;
};

export function TicketDetails({ ticket, onChange, onClose, serviceTicketCreated, onCreateServiceTicket }: TicketDetailsProps) {
  // The table shows "--" for a missing date; the date input needs an empty value.
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(ticket.dueDate) ? ticket.dueDate : '';
  const assigneeOptions = assignees.includes(ticket.assignee) ? assignees : [ticket.assignee, ...assignees];

  return (
    <aside className="overview ticket-details" aria-labelledby="ticket-details-title">
      <header className="overview__header">
        <h2 className="overview__title" id="ticket-details-title">
          <span>{ticket.header}</span>
          <span>{ticket.location}</span>
        </h2>
        <button type="button" className="overview__close" onClick={onClose} aria-label="Close ticket details">
          <img src={alertsAsset('panel-close.svg')} alt="" width={16} height={16} />
        </button>
      </header>

      <Section title="Ticket Details" defaultOpen>
        <div className="overview-card ticket-form">
          <div className="ticket-form__intro">
            <h4>{ticket.task}</h4>
            <p>System: {ticket.site}</p>
            <p>Location: {ticket.location}</p>
          </div>

          <div className="ticket-form__fields">
            <Field label="Ticket Status">
              {(id) => <Select id={id} value={ticket.state} options={ticketStates} onChange={(state) => onChange({ state, done: state === 'Done' ? true : ticket.done })} />}
            </Field>
            <Field label="Priority">
              {(id) => <Select id={id} value={ticket.priority} options={priorities} onChange={(priority) => onChange({ priority })} />}
            </Field>
            <Field label="Due date">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className="ticket-control"
                  value={dueDate}
                  onChange={(e) => onChange({ dueDate: e.target.value || '--' })}
                />
              )}
            </Field>
            <Field label="Assignee">
              {(id) => <Select id={id} value={ticket.assignee} options={assigneeOptions} onChange={(assignee) => onChange({ assignee })} />}
            </Field>
            <Field label="Fix Category">
              {(id) => <Select id={id} value={ticket.fixCategory} options={fixCategories} onChange={(fixCategory) => onChange({ fixCategory })} />}
            </Field>
            <Field label="Estimated Outage Time" alt>
              {(id) => <Hours id={id} value={ticket.outageHours} onChange={(outageHours) => onChange({ outageHours })} />}
            </Field>
            <Field label="Travel time" alt>
              {(id) => <Hours id={id} value={ticket.travelHours} onChange={(travelHours) => onChange({ travelHours })} />}
            </Field>
          </div>
        </div>
      </Section>

      <div className="ticket-details__cta">
        <button type="button" className="overview__cta" onClick={onCreateServiceTicket} disabled={serviceTicketCreated}>
          {serviceTicketCreated ? 'SMA Service Ticket created' : 'Create SMA Service Ticket'}
        </button>
      </div>

      <Section title="Recommendation" defaultOpen className="ticket-details__flush">
        <div className="overview-callout overview-callout--issue">
          <h4>Work description</h4>
          <p>
            Investigate the affected inverter and replace the faulty component.
            <br />
            Verify normal operation after completion.
          </p>
        </div>
        <div className="overview-callout overview-callout--fix">
          <h4>Next Steps:</h4>
          <ol className="ticket-steps">
            {nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="overview-card ticket-resources">
          <h4>Required Resources</h4>
          <dl className="overview-rows">
            {resources.map(([label, value]) => (
              <div key={label} className="overview-rows__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ticket-safety" role="note">
          <h4>
            <span aria-hidden="true">⚠️</span> Safety Alert
          </h4>
          <p>Critical safety protocols must be followed. Ensure proper PPE and emergency procedures are in place before proceeding.</p>
        </div>
      </Section>

      <Section title="Similar alerts" />
      <Section title="Downloads" />
      <Section title="Open in other..." />
    </aside>
  );
}
