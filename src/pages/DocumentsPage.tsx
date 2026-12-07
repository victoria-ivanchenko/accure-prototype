import { useEffect, useMemo, useRef, useState } from 'react';
import {
  columnValue,
  documentColumns,
  draftFrom,
  initialDocuments,
  initialMissing,
  parseTags,
  type DocumentColumnKey,
  type DocumentDraft,
  type DocumentFile,
  type MissingDocument,
} from '../data/documents';
import { ListTopBar } from '../components/ListTopBar';
import { Pagination } from '../components/Pagination';
import { AssistantButton } from '../components/AssistantButton';
import { sharedAsset } from '../components/sharedIcons';
import { alertsAsset } from '../components/alerts/icons';
import { documentsAsset } from '../components/documents/icons';
import { MissingDocuments } from '../components/documents/MissingDocuments';
import { DocumentTable, type DocumentSort } from '../components/documents/DocumentTable';
import { DocumentForm } from '../components/documents/DocumentForm';
import { DocumentViewer } from '../components/documents/DocumentViewer';
import './DocumentsPage.css';

const PAGE_SIZE = 8;

type Panel = { kind: 'upload'; missingId?: string; initial: DocumentDraft } | { kind: 'preview'; id: string } | null;

const emptyDraft: DocumentDraft = { name: '', plant: 'Sunset_Plaza', type: 'Specifications', tags: '' };

function today() {
  return new Date().toISOString().slice(0, 10);
}

function compare(a: DocumentFile, b: DocumentFile, key: DocumentColumnKey) {
  return String(columnValue(a, key)).localeCompare(String(columnValue(b, key)), undefined, { numeric: true });
}

/** Downloads a text placeholder, since the prototype holds no real files. */
function downloadPlaceholder(doc: DocumentFile) {
  const url = URL.createObjectURL(new Blob([`${doc.name}\nType: ${doc.type}\nUpdated: ${doc.updated}\n`], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${doc.name.replace(/\.pdf$/i, '')}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState(initialDocuments);
  const [missing, setMissing] = useState(initialMissing);
  const [sort, setSort] = useState<DocumentSort>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  // A copied link (#/documents/<id>) opens that document's preview.
  const [panel, setPanel] = useState<Panel>(() => {
    const id = window.location.hash.split('/')[2];
    return id && initialDocuments.some((d) => d.id === id) ? { kind: 'preview', id } : null;
  });
  const [status, setStatus] = useState('');
  const sortRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = q ? documents.filter((d) => d.name.toLowerCase().includes(q)) : documents;
    return sort ? [...rows].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * compare(a, b, sort.key)) : rows;
  }, [documents, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const previewed = panel?.kind === 'preview' ? documents.find((d) => d.id === panel.id) ?? null : null;

  useEffect(() => setPage(1), [query, sort]);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  // Escape closes the sort menu first, then the open panel.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (sortOpen) setSortOpen(false);
      else setPanel(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (sortOpen && !sortRef.current?.contains(event.target as Node)) setSortOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [sortOpen]);

  const handleSort = (key: DocumentColumnKey) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'desc' } : s.dir === 'desc' ? { key, dir: 'asc' } : null));

  const copyLink = (doc: DocumentFile) => {
    const url = `${window.location.origin}${window.location.pathname}#/documents/${doc.id}`;
    navigator.clipboard?.writeText(url).then(
      () => setStatus('Link copied to the clipboard'),
      () => setStatus('Could not copy the link'),
    );
  };

  const openUpload = (item?: MissingDocument) =>
    setPanel({
      kind: 'upload',
      missingId: item?.id,
      initial: item ? { name: item.name, plant: 'Sunset_Plaza', type: item.type, tags: item.tag } : emptyDraft,
    });

  const upload = (draft: DocumentDraft, missingId?: string) => {
    const doc: DocumentFile = {
      id: `doc-${Date.now()}`,
      name: draft.name,
      updated: today(),
      uploadedBy: 'SMA',
      type: draft.type,
      sites: [],
      tags: parseTags(draft.tags),
      plants: draft.plant ? [draft.plant] : [],
      pages: 1,
    };
    setDocuments((docs) => [doc, ...docs]);
    if (missingId) setMissing((items) => items.filter((m) => m.id !== missingId));
    setSort(null);
    setQuery('');
    setPage(1);
    setPanel(null);
    setStatus(`${doc.name} uploaded`);
  };

  const save = (id: string, draft: DocumentDraft) => {
    setDocuments((docs) =>
      docs.map((d) =>
        d.id === id
          ? { ...d, name: draft.name, type: draft.type, tags: parseTags(draft.tags), plants: draft.plant ? [draft.plant] : [], updated: today() }
          : d,
      ),
    );
    setStatus('Changes saved');
  };

  const sortLabel = sort ? documentColumns.find((c) => c.key === sort.key)?.label : null;

  return (
    <div className={`documents${previewed ? ' documents--preview' : ''}`}>
      <ListTopBar
        title="Documents"
        actions={
          <div className="doc-bar">
            {searchOpen && (
              <input
                className="doc-bar__search"
                type="search"
                placeholder="Search by file name"
                aria-label="Search documents by file name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
            )}
            <div className="doc-sort" ref={sortRef}>
              <button
                type="button"
                className={`doc-button${sortOpen ? ' is-open' : ''}`}
                onClick={() => setSortOpen((v) => !v)}
                aria-expanded={sortOpen}
                aria-controls="doc-sort-menu"
              >
                <img src={alertsAsset('sort-asc.svg')} alt="" width={16} height={16} />
                <span>{sortLabel ? `Sort: ${sortLabel}` : 'Sort'}</span>
              </button>
              {sortOpen && (
                <div className="doc-sort__menu" id="doc-sort-menu" role="group" aria-label="Sort documents">
                  {documentColumns.map((c) => {
                    const active = sort?.key === c.key;
                    return (
                      <button key={c.key} type="button" aria-pressed={active} className={active ? 'is-active' : undefined} onClick={() => handleSort(c.key)}>
                        <span>{c.label}</span>
                        {active && <span className="doc-sort__dir">{sort.dir === 'asc' ? 'A–Z' : 'Z–A'}</span>}
                      </button>
                    );
                  })}
                  <button type="button" onClick={() => setSort(null)} disabled={!sort}>
                    Clear sort
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              className={`doc-button doc-button--icon${searchOpen ? ' is-open' : ''}`}
              onClick={() => {
                if (searchOpen) setQuery('');
                setSearchOpen((v) => !v);
              }}
              aria-pressed={searchOpen}
              aria-label="Search"
            >
              <img src={documentsAsset('search.svg')} alt="" width={16} height={16} />
            </button>
            <button type="button" className="doc-button doc-button--primary" onClick={() => openUpload()}>
              <img src={sharedAsset('upload.svg')} alt="" width={16} height={16} />
              <span>Upload a document</span>
            </button>
          </div>
        }
      />

      {previewed ? (
        <div className="documents__preview">
          <DocumentViewer key={previewed.id} doc={previewed} onCopyLink={() => copyLink(previewed)} onDownload={() => downloadPlaceholder(previewed)} />
          <aside className="documents__panel documents__panel--docked">
            <DocumentForm
              key={previewed.id}
              mode="edit"
              title={previewed.name}
              initial={draftFrom(previewed)}
              onClose={() => setPanel(null)}
              onSubmit={(draft) => save(previewed.id, draft)}
            />
          </aside>
        </div>
      ) : (
        <main className="documents__main" aria-label="Documents">
          <MissingDocuments items={missing} onUpload={openUpload} />
          <div className="documents__scroll">
            <DocumentTable
              rows={rows}
              sort={sort}
              onSort={handleSort}
              onOpen={(doc) => setPanel({ kind: 'preview', id: doc.id })}
              onCopyLink={copyLink}
              onDownload={downloadPlaceholder}
              emptyText={query ? `No documents match “${query}”.` : 'No documents yet.'}
            />
          </div>
          <footer className="documents__footer">
            <Pagination page={current} pageCount={pageCount} onChange={setPage} />
          </footer>
        </main>
      )}

      {panel?.kind === 'upload' && (
        <>
          <div className="documents__scrim" onClick={() => setPanel(null)} aria-hidden="true" />
          <aside className="documents__panel" role="dialog" aria-modal="true" aria-label="Upload document">
            <DocumentForm
              mode="upload"
              title="Upload document"
              initial={panel.initial}
              onClose={() => setPanel(null)}
              onSubmit={(draft) => upload(draft, panel.missingId)}
            />
          </aside>
        </>
      )}

      {!panel && <AssistantButton />}

      <p className="documents__status" role="status">
        {status}
      </p>
    </div>
  );
}
