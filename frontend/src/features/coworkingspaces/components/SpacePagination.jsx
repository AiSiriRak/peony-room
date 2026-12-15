function getPageWindow(currentPage, totalPages, radius = 2) {
  const maxVisible = radius * 2 + 1;
  let start = Math.max(1, currentPage - radius);
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);

  const pages = [];
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  return pages;
}

function SpacePagination({ page, pagination, onPageChange }) {
  const totalPages = pagination?.totalPages || 1;

  // Hide pagination bar if there is only 1 page of results
  if (totalPages <= 1) {
    return null;
  }

  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const visiblePages = getPageWindow(page, totalPages, 2);

  return (
    <nav
      aria-label="Co-working space pagination"
      className="w-full max-w-5xl flex items-center justify-center gap-2 pt-2"
    >
      {/* Previous Arrow "<" */}
      <button
        type="button"
        disabled={!hasPrev}
        onClick={() => hasPrev && onPageChange(page - 1)}
        aria-label="Previous page"
        className={`w-10 h-10 rounded-full text-body font-bold flex items-center justify-center border transition-colors ${
          hasPrev
            ? "bg-white border-dark-pink text-dark-pink hover:bg-light-pink hover:border-dark-pink cursor-pointer"
            : "bg-gray border-dark-pink text-black/30 cursor-not-allowed"
        }`}
      >
        &lt;
      </button>

      {/* Numbered Page Buttons (Current ± 2) */}
      {visiblePages.map((pageNum) => {
        const isActive = pageNum === page;
        return (
          <button
            key={pageNum}
            type="button"
            onClick={() => !isActive && onPageChange(pageNum)}
            aria-current={isActive ? "page" : undefined}
            className={`w-10 h-10 rounded-full text-body flex items-center justify-center border transition-colors ${
              isActive
                ? "bg-primary-pink border-dark-pink text-black font-bold cursor-default"
                : "bg-white border-dark-pink text-black hover:bg-light-pink hover:border-dark-pink cursor-pointer"
            }`}
          >
            {pageNum}
          </button>
        );
      })}

      {/* Next Arrow ">" */}
      <button
        type="button"
        disabled={!hasNext}
        onClick={() => hasNext && onPageChange(page + 1)}
        aria-label="Next page"
        className={`w-10 h-10 rounded-full text-body font-bold flex items-center justify-center border transition-colors ${
          hasNext
            ? "bg-white border-dark-pink text-dark-pink hover:bg-light-pink hover:border-dark-pink cursor-pointer"
            : "bg-gray border-dark-pink text-black/30 cursor-not-allowed"
        }`}
      >
        &gt;
      </button>
    </nav>
  );
}

export default SpacePagination;
