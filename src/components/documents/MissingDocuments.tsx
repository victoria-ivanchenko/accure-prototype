import { useState } from 'react';
import type { MissingDocument } from '../../data/documents';
import { documentsAsset } from './icons';
import { sharedAsset } from '../sharedIcons';

type MissingDocumentsProps = {
  items: MissingDocument[];
  onUpload: (item: MissingDocument) => void;
};

/** Red notice above the table; expands into the list of documents still to upload. */
export function MissingDocuments({ items, onUpload }: MissingDocumentsProps) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <section className={`doc-missing${open ? ' is-open' : ''}`} aria-labelledby="doc-missing-title">
      <button type="button" className="doc-missing__toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="doc-missing-list">
        <span className="doc-missing__icon">
          <img src={documentsAsset('file-warning.svg')} alt="" width={32} height={32} />
        </span>
        <span className="doc-missing__text">
          <strong id="doc-missing-title">Please upload the required missing documents</strong>
          <span>
            {items.length} Missing document{items.length === 1 ? '' : 's'}
          </span>
        </span>
        <img className="doc-missing__chevron" src={documentsAsset('chevron.svg')} alt="" width={20} height={20} />
      </button>

      {open && (
        <ul className="doc-missing__list" id="doc-missing-list">
          {items.map((item) => (
            <li key={item.id} className="doc-missing__row">
              <span className="doc-missing__name">{item.name}</span>
              <span className="doc-missing__meta">
                <span>#{item.tag}</span>
                <span className="doc-pill">{item.type}</span>
              </span>
              <button type="button" className="doc-button doc-button--primary doc-missing__upload" onClick={() => onUpload(item)} aria-label={`Upload ${item.name}`}>
                <img src={sharedAsset('upload.svg')} alt="" width={16} height={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
