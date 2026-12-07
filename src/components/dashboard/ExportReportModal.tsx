import { useState, type FormEvent } from 'react';
import { asset } from './icons';
import { Modal } from './Modal';
import './ExportReportModal.css';

const assetOptions = ['Plant A', 'Plant B', 'Plant C', 'Sub Station 1', 'Sub Station 2', 'Sub Station 3'];

type ExportReportModalProps = { onClose: () => void; onExported: (asset: string) => void };

export function ExportReportModal({ onClose, onExported }: ExportReportModalProps) {
  const [selected, setSelected] = useState('');
  const [start, setStart] = useState('');
  const [error, setError] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!selected || !start) {
      setError('Select an asset and a start time first.');
      return;
    }
    onExported(selected);
  }

  return (
    <Modal title="Export Report" width={380} onClose={onClose}>
      <form className="export" onSubmit={submit} noValidate>
        <div className="export__header">
          <h2 className="export__title">
            <img src={asset('file-export.svg')} alt="" width={20} height={20} />
            Export Report
          </h2>
          <p className="export__intro">
            Select an asset and start time to create a 3-hour, timestamped report. It will be generated and emailed to{' '}
            <span>thomas.becker@company.com.</span>
          </p>
        </div>

        <div className="export__fields">
          <label className="export__field">
            <span>Asset</span>
            <span className="export__control">
              <select value={selected} onChange={(e) => { setSelected(e.target.value); setError(''); }} className={selected ? '' : 'is-placeholder'}>
                <option value="" disabled>Select asset</option>
                {assetOptions.map((o) => <option key={o}>{o}</option>)}
              </select>
              <img src={asset('select-chevron.svg')} alt="" width={16} height={16} />
            </span>
          </label>

          <label className="export__field">
            <span>Start Time &amp; Date</span>
            <span className="export__control">
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => { setStart(e.target.value); setError(''); }}
                className={start ? '' : 'is-placeholder'}
                aria-label="Start time and date"
              />
              {!start && <span className="export__placeholder">Select start time and date</span>}
              <img src={asset('calendar.svg')} alt="" width={16} height={16} />
            </span>
          </label>

          {error && <p className="export__error" role="alert">{error}</p>}

          <button type="submit" className="primary-button export__submit">Export</button>
        </div>
      </form>
    </Modal>
  );
}
