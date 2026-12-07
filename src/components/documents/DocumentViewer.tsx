import { useState } from 'react';
import type { DocumentFile } from '../../data/documents';
import { documentsAsset } from './icons';

const ZOOM_LEVELS = [50, 75, 100, 125, 150, 200];

type DocumentViewerProps = {
  doc: DocumentFile;
  onCopyLink: () => void;
  onDownload: () => void;
};

/** Page viewer of the Preview state. There is no real file, so each page is a blank A4 sheet. */
export function DocumentViewer({ doc, onCopyLink, onDownload }: DocumentViewerProps) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const zoomIndex = ZOOM_LEVELS.indexOf(zoom);

  return (
    <section className="doc-viewer" aria-label={`Preview of ${doc.name}`}>
      <div className="doc-viewer__toolbar">
        <div className="doc-viewer__group">
          <span className="doc-viewer__pager">
            <button type="button" className="doc-icon-button" onClick={() => setPage((p) => p - 1)} disabled={page <= 1} aria-label="Previous page">
              <img src={documentsAsset('page-prev.svg')} alt="" width={24} height={24} />
            </button>
            <button type="button" className="doc-icon-button" onClick={() => setPage((p) => p + 1)} disabled={page >= doc.pages} aria-label="Next page">
              <img src={documentsAsset('page-next.svg')} alt="" width={24} height={24} />
            </button>
          </span>
          <span aria-live="polite">
            {page}/{doc.pages}
          </span>
        </div>

        <div className="doc-viewer__group doc-viewer__zoom">
          <button type="button" className="doc-icon-button" onClick={() => setZoom(ZOOM_LEVELS[zoomIndex + 1])} disabled={zoomIndex >= ZOOM_LEVELS.length - 1} aria-label="Zoom in">
            <img src={documentsAsset('zoom-in.svg')} alt="" width={24} height={24} />
          </button>
          <span className="doc-viewer__zoom-select">
            <select value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom">
              {ZOOM_LEVELS.map((z) => (
                <option key={z} value={z}>
                  {z}%
                </option>
              ))}
            </select>
            <img src={documentsAsset('zoom-chevron.svg')} alt="" width={16} height={16} />
          </span>
          <button type="button" className="doc-icon-button" onClick={() => setZoom(ZOOM_LEVELS[zoomIndex - 1])} disabled={zoomIndex <= 0} aria-label="Zoom out">
            <img src={documentsAsset('zoom-out.svg')} alt="" width={24} height={24} />
          </button>
        </div>

        <div className="doc-viewer__group doc-viewer__tools">
          <button type="button" className="doc-icon-button" onClick={onCopyLink} aria-label="Copy link">
            <img src={documentsAsset('viewer-link.svg')} alt="" width={24} height={24} />
          </button>
          <button type="button" className="doc-icon-button" onClick={onDownload} aria-label="Download">
            <img src={documentsAsset('viewer-download.svg')} alt="" width={24} height={24} />
          </button>
        </div>
      </div>

      <div className="doc-viewer__canvas">
        <div className="doc-viewer__page" style={{ width: (595 * zoom) / 100, height: (842 * zoom) / 100 }} aria-label={`Page ${page} of ${doc.pages}`} role="img" />
      </div>
    </section>
  );
}
