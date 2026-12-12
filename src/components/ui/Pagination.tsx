import { ChevronLeft, ChevronRight } from 'lucide-react';

const MAX_PAGE_BUTTONS = 5;

/** "Showing 6–10 of 23" with previous/next and a window of page numbers around the current one. */
export default function Pagination({ page, pageCount, pageSize, total, onChange }: {
  page: number; // zero-based
  pageCount: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  const start = Math.max(0, Math.min(page - Math.floor(MAX_PAGE_BUTTONS / 2), pageCount - MAX_PAGE_BUTTONS));
  const pages = Array.from({ length: Math.min(MAX_PAGE_BUTTONS, pageCount) }, (_, i) => start + i);
  const btn = 'h-8 min-w-8 px-2 flex items-center justify-center rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Showing {page * pageSize + 1}–{Math.min(total, (page + 1) * pageSize)} of {total}
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button className={btn} style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                disabled={page === 0} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft className="w-4 h-4" />
        </button>
        {pages.map(p => (
          <button key={p} className={btn} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}
                  style={p === page
                    ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--surface)' }
                    : { borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            {p + 1}
          </button>
        ))}
        <button className={btn} style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                disabled={page >= pageCount - 1} onClick={() => onChange(page + 1)} aria-label="Next page">
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
}
