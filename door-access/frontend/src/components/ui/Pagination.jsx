/** "Showing 1 to 10 of 42" with previous / page numbers / next. Long ranges collapse to 1 … 4 5 6 … 12. */
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({ page, totalPages, totalElements, size, onChange, noun = 'items' }) {
  if (totalElements === 0) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i).filter(
    i => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1,
  )
  return (
    <div className="pager">
      <span>
        Showing {page * size + 1} to {Math.min((page + 1) * size, totalElements)} of {totalElements} {noun}
      </span>
      <span className="pg">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page === 0} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        {pages.map((p, i) => (
          <span key={p} style={{ display: 'contents' }}>
            {i > 0 && p - pages[i - 1] > 1 && <span className="gap">…</span>}
            <button
              type="button"
              className={p === page ? 'on' : ''}
              onClick={() => onChange(p)}
              aria-label={`Page ${p + 1}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p + 1}
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </span>
    </div>
  )
}
