import { focusRing } from './styles'

// Page numbers to show: first, last and the pages around the current one, with gaps marked '…'.
const pagesToShow = (page, pageCount) => {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, index) => index + 1)
  const near = page <= 2 ? [1, 2, 3] : page >= pageCount - 1 ? [pageCount - 2, pageCount - 1, pageCount] : [page - 1, page, page + 1]
  const pages = [...new Set([1, ...near, pageCount])]
  return pages.flatMap((entry, index) => (index > 0 && entry - pages[index - 1] > 1 ? ['…', entry] : [entry]))
}

const box = 'flex size-8 shrink-0 items-center justify-center rounded-[10px] text-[13px] font-semibold'

// Footer of a table: what is showing on the left (`children`), page buttons on the right. Pages count from 1.
function Pagination({ page, pageCount, onChange, children }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-5 py-[14px]">
      <p className="min-w-0 flex-1 basis-[200px] text-[13px] text-[#5b5853]">{children}</p>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1.5">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} className={`${box} border border-[#e7e5e1] text-[#1f1d1a] hover:bg-[#f6f5f3] disabled:opacity-40 ${focusRing}`}>
            ‹
          </button>
          {pagesToShow(page, pageCount).map((entry, index) =>
            entry === '…' ? (
              // Gaps are not pages, so the index is their only identity.
              <span key={`gap-${index}`} className={`${box} border border-[#e7e5e1] text-[#1f1d1a]`}>
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? 'page' : undefined}
                onClick={() => onChange(entry)}
                className={`${box} min-w-8 px-1 ${focusRing} ${entry === page ? 'bg-brand text-white' : 'border border-[#e7e5e1] text-[#1f1d1a] hover:bg-[#f6f5f3]'} ${String(entry).length > 2 ? 'w-auto px-2' : ''}`}
              >
                {entry}
              </button>
            ),
          )}
          <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => onChange(page + 1)} className={`${box} border border-[#e7e5e1] text-[#1f1d1a] hover:bg-[#f6f5f3] disabled:opacity-40 ${focusRing}`}>
            ›
          </button>
        </nav>
      )}
    </div>
  )
}

export default Pagination
