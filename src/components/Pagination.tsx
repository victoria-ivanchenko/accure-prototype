import { sharedAsset } from './sharedIcons';
import './Pagination.css';

type PaginationProps = { page: number; pageCount: number; onChange: (page: number) => void };

export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" className="pagination__link" onClick={() => onChange(page - 1)} disabled={page === 1}>
        <img src={sharedAsset('chevron-left.svg')} alt="" width={16} height={16} />
        Previous
      </button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={`pagination__item${n === page ? ' is-current' : ''}`}
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          aria-label={`Page ${n}`}
        >
          {n}
        </button>
      ))}
      <button type="button" className="pagination__link" onClick={() => onChange(page + 1)} disabled={page === pageCount}>
        Next
        <img src={sharedAsset('chevron-right.svg')} alt="" width={16} height={16} />
      </button>
    </nav>
  );
}
