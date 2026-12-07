import { ACTIONS_COLUMN_WIDTH, columnValue, documentColumns, type DocumentColumnKey, type DocumentFile } from '../../data/documents';
import { alertsAsset } from '../alerts/icons';
import { documentsAsset } from './icons';

export type DocumentSort = { key: DocumentColumnKey; dir: 'asc' | 'desc' } | null;

type DocumentTableProps = {
  rows: DocumentFile[];
  sort: DocumentSort;
  onSort: (key: DocumentColumnKey) => void;
  onOpen: (doc: DocumentFile) => void;
  onCopyLink: (doc: DocumentFile) => void;
  onDownload: (doc: DocumentFile) => void;
  emptyText: string;
};

export function DocumentTable({ rows, sort, onSort, onOpen, onCopyLink, onDownload, emptyText }: DocumentTableProps) {
  const ariaSort = (key: DocumentColumnKey) => (sort?.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined);

  return (
    <table className="doc-table">
      <colgroup>
        {documentColumns.map((c) => (
          <col key={c.key} style={{ width: c.width }} />
        ))}
        <col style={{ width: ACTIONS_COLUMN_WIDTH }} />
      </colgroup>
      <thead>
        <tr>
          {documentColumns.map((c) => (
            <th key={c.key} aria-sort={ariaSort(c.key)}>
              <button type="button" className="doc-table__sort" onClick={() => onSort(c.key)}>
                {c.label}
                <img className={sort?.key === c.key && sort.dir === 'asc' ? 'is-asc' : undefined} src={alertsAsset('sort-arrow.svg')} alt="" width={7} height={6} />
              </button>
            </th>
          ))}
          <th>
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((doc) => (
          <tr key={doc.id} onClick={() => onOpen(doc)}>
            {documentColumns.map((c) =>
              c.key === 'name' ? (
                <th key={c.key} scope="row">
                  <button
                    type="button"
                    className="doc-table__open"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(doc);
                    }}
                  >
                    {doc.name}
                  </button>
                </th>
              ) : (
                <td key={c.key}>{columnValue(doc, c.key)}</td>
              ),
            )}
            <td className="doc-table__actions" onClick={(e) => e.stopPropagation()}>
              <div>
                <button type="button" className="doc-icon-button" onClick={() => onCopyLink(doc)} aria-label={`Copy link to ${doc.name}`}>
                  <img src={documentsAsset('link.svg')} alt="" width={20} height={20} />
                </button>
                <button type="button" className="doc-icon-button" onClick={() => onDownload(doc)} aria-label={`Download ${doc.name}`}>
                  <img src={documentsAsset('download.svg')} alt="" width={20} height={20} />
                </button>
                <button type="button" className="doc-table__ask" aria-label={`Ask the assistant about ${doc.name}`}>
                  <img src={documentsAsset('star.svg')} alt="" width={16} height={16} />
                </button>
              </div>
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr className="doc-table__empty">
            <td colSpan={documentColumns.length + 1}>{emptyText}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
