import { formatDuration, formatTimestamp, type EventLog } from '../../data/events';
import { Section } from '../alerts/AlertOverview';
import { alertsAsset } from '../alerts/icons';
import '../alerts/AlertOverview.css';

type EventDetailsProps = {
  event: EventLog;
  onClose: () => void;
  ticketCreated: boolean;
  onCreateTicket: () => void;
};

export function EventDetails({ event, onClose, ticketCreated, onCreateTicket }: EventDetailsProps) {
  const rows: [string, string][] = [
    ['Severity', String(event.severity)],
    ['Site', event.site],
    ['State', event.state],
    ['Source ID', event.source],
    ['Estimated downtime', event.estimatedDowntime],
    ['Event start', formatTimestamp(event.eventStart)],
    ['Reception time', formatTimestamp(event.received)],
    ['Alarm delay', formatDuration(event.alarmDelaySeconds)],
    ['Duration', formatDuration(event.durationSeconds)],
  ];

  return (
    <aside className="overview event-details" aria-labelledby="event-details-title">
      <div className="event-details__body">
        <header className="overview__header">
          <h2 className="overview__title" id="event-details-title">
            <span>{event.description}</span>
            <span>{event.source}</span>
          </h2>
          <button type="button" className="overview__close" onClick={onClose} aria-label="Close event details">
            <img src={alertsAsset('panel-close.svg')} alt="" width={16} height={16} />
          </button>
        </header>

        <Section title="Details" defaultOpen>
          <dl className="overview-card overview-rows">
            {rows.map(([label, value]) => (
              <div key={label} className="overview-rows__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>

      <button type="button" className="overview__cta" onClick={onCreateTicket} disabled={ticketCreated}>
        {ticketCreated ? 'Ticket created' : 'Create Ticket'}
      </button>
    </aside>
  );
}
