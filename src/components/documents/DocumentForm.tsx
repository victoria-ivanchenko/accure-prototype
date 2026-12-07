import { useId, useRef, useState, type FormEvent } from 'react';
import { documentTypes, plants, type DocumentDraft, type DocumentType } from '../../data/documents';
import { documentsAsset } from './icons';

const MAX_FILE_SIZE = 100 * 1024 * 1024;

type DocumentFormProps = {
  /** "upload" shows the file dropzone; "edit" edits an existing document. */
  mode: 'upload' | 'edit';
  title: string;
  initial: DocumentDraft;
  onClose: () => void;
  onSubmit: (draft: DocumentDraft) => void;
};

/** Right-hand panel used both for "Upload document" and for editing a previewed document. */
export function DocumentForm({ mode, title, initial, onClose, onSubmit }: DocumentFormProps) {
  const [draft, setDraft] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const set = <K extends keyof DocumentDraft>(key: K, value: DocumentDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const pick = (chosen: File | undefined) => {
    if (!chosen) return;
    if (chosen.size > MAX_FILE_SIZE) {
      setFileError('This file is larger than 100 MB.');
      return;
    }
    setFileError('');
    setFile(chosen);
    // Keep a name the user typed; otherwise name the document after the file.
    if (!draft.name.trim()) set('name', chosen.name);
  };

  const canSubmit = draft.name.trim() !== '' && (mode === 'edit' || file !== null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSubmit({ ...draft, name: draft.name.trim() });
  };

  return (
    <form className="doc-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <div className="doc-form__body">
        <header className="doc-form__header">
          <h2 id={`${id}-title`}>{title}</h2>
          <button type="button" className="doc-icon-button" onClick={onClose} aria-label="Close">
            <img src={documentsAsset('close.svg')} alt="" width={24} height={24} />
          </button>
        </header>

        {mode === 'upload' && (
          <div className="doc-form__file">
            <button
              type="button"
              className={`doc-dropzone${dragging ? ' is-dragging' : ''}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files[0]);
              }}
              aria-describedby={`${id}-file-help`}
            >
              <img src={documentsAsset('file-upload.svg')} alt="" width={16} height={16} />
              <span>{file ? file.name : 'Upload File'}</span>
            </button>
            <input ref={inputRef} type="file" hidden onChange={(e) => pick(e.target.files?.[0])} />
            <p id={`${id}-file-help`} className={`doc-form__help${fileError ? ' is-error' : ''}`} role={fileError ? 'alert' : undefined}>
              {fileError || 'Maximum file size: 100 MB'}
            </p>
          </div>
        )}

        <div className="doc-field">
          <label htmlFor={`${id}-name`}>File Name</label>
          <input id={`${id}-name`} className="doc-control" value={draft.name} onChange={(e) => set('name', e.target.value)} required />
        </div>

        <div className="doc-field">
          <label htmlFor={`${id}-plant`}>Associated plants</label>
          {draft.plant ? (
            <div className="doc-control doc-control--chip">
              <span id={`${id}-plant`}>{draft.plant}</span>
              <button type="button" className="doc-chip-remove" onClick={() => set('plant', '')} aria-label={`Remove ${draft.plant}`}>
                <img src={documentsAsset('remove.svg')} alt="" width={16} height={16} />
              </button>
            </div>
          ) : (
            <span className="doc-select">
              <select id={`${id}-plant`} className="doc-control" value="" onChange={(e) => set('plant', e.target.value)}>
                <option value="" disabled>
                  Select a plant
                </option>
                {plants.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <img src={documentsAsset('select-chevron.svg')} alt="" width={16} height={16} />
            </span>
          )}
        </div>

        <div className="doc-field">
          <label htmlFor={`${id}-type`}>Type</label>
          <span className="doc-select">
            <select id={`${id}-type`} className="doc-control" value={draft.type} onChange={(e) => set('type', e.target.value as DocumentType)}>
              {documentTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <img src={documentsAsset('select-chevron.svg')} alt="" width={16} height={16} />
          </span>
        </div>

        <div className="doc-field">
          <label htmlFor={`${id}-tags`}>Tags (optional)</label>
          <input id={`${id}-tags`} className="doc-control" value={draft.tags} onChange={(e) => set('tags', e.target.value)} aria-describedby={`${id}-tags-help`} />
          <p id={`${id}-tags-help`} className="doc-form__help">
            Tags are separated by a comma (,)
          </p>
        </div>
      </div>

      <button type="submit" className="doc-button doc-button--primary doc-form__submit" disabled={!canSubmit}>
        {mode === 'upload' ? 'Upload document' : 'Save'}
      </button>
    </form>
  );
}
