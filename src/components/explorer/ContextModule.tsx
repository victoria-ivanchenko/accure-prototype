import { useState, type ReactNode } from 'react';
import { similarAlerts } from '../../data/explorer';
import { explorerAsset } from './icons';
import './ContextModule.css';

type ContextModuleProps = {
  onClose: () => void;
  onDownloadCsv: () => void;
  onDownloadPdf: () => void;
  onDownloadJpg: () => void;
  /** A short confirmation after a download, e.g. "Downloaded data.csv". */
  status: string;
};

type SectionProps = { id: string; title: string; count?: { value: number; tone: 'accent' | 'muted' }; href: string; linkLabel: string; children: ReactNode };

function Section({ id, title, count, href, linkLabel, children }: SectionProps) {
  const [open, setOpen] = useState(true);
  return (
    <section className="context__section" aria-labelledby={`${id}-title`}>
      <header className="context__section-head">
        <h3 id={`${id}-title`}>
          {title}
          {count && <span className={`context__count context__count--${count.tone}`}>{count.value}</span>}
        </h3>
        <div className="context__section-actions">
          <a href={href} aria-label={linkLabel} title={linkLabel}>
            <img src={explorerAsset('external-link.svg')} alt="" width={16} height={16} />
          </a>
          <button type="button" aria-expanded={open} aria-controls={`${id}-body`} aria-label={`${open ? 'Collapse' : 'Expand'} ${title}`} onClick={() => setOpen((o) => !o)}>
            <img className={open ? 'is-open' : undefined} src={explorerAsset('section-chevron.svg')} alt="" width={16} height={16} />
          </button>
        </div>
      </header>
      {open && <div id={`${id}-body`}>{children}</div>}
    </section>
  );
}

const Empty = ({ text }: { text: string }) => (
  <div className="context__empty">
    <span className="context__empty-icon">
      <img src={explorerAsset('file-warning.svg')} alt="" width={15} height={15} />
    </span>
    {text}
  </div>
);

/** Right panel of the Data Explorer ("Context Module"): downloads, similar alerts, system logs and related tasks. */
export function ContextModule({ onClose, onDownloadCsv, onDownloadPdf, onDownloadJpg, status }: ContextModuleProps) {
  const downloads = [
    { label: 'Data for selected parameters. csv', icon: 'database.svg', onClick: onDownloadCsv },
    { label: 'Complete report. pdf', icon: 'file-text.svg', onClick: onDownloadPdf },
    { label: 'Complete report. jpg', icon: 'image.svg', onClick: onDownloadJpg },
  ];

  return (
    <aside className="context" aria-labelledby="context-title">
      <header className="context__head">
        <h2 id="context-title">Context Module</h2>
        <button type="button" onClick={onClose} aria-label="Close Context Module">
          <img src={explorerAsset('chevron-right.svg')} alt="" width={16} height={16} />
        </button>
      </header>

      <Section id="context-downloads" title="Downloads" href="#/documents" linkLabel="Open Documents">
        <ul className="context__downloads">
          {downloads.map((d) => (
            <li key={d.label}>
              <button type="button" onClick={d.onClick}>
                <span className="context__file-icon">
                  <img src={explorerAsset(d.icon)} alt="" width={12} height={12} />
                </span>
                <span className="context__file-name">{d.label}</span>
                <img src={explorerAsset('download.svg')} alt="" width={16} height={16} />
              </button>
            </li>
          ))}
        </ul>
        <p className="context__status" role="status">
          {status}
        </p>
      </Section>

      <Section id="context-alerts" title="Similar alerts" count={{ value: similarAlerts.total, tone: 'accent' }} href="#/alerts" linkLabel="Open Alerts">
        <ul className="context__alerts">
          {similarAlerts.latest.map((alert, i) => (
            <li key={i}>
              <span>{alert.name}</span>
              <span className="context__tag">{alert.severity}</span>
              <time dateTime={alert.date}>{alert.date}</time>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="context-logs" title="System logs" count={{ value: 0, tone: 'muted' }} href="#/events" linkLabel="Open Event Logs">
        <Empty text="No recent logs for selected systems" />
      </Section>

      <Section id="context-tasks" title="Related Tasks" count={{ value: 0, tone: 'muted' }} href="#/tickets" linkLabel="Open Tickets">
        <Empty text="No recent tasks for selected systems" />
      </Section>
    </aside>
  );
}
