/**
 * PaginationControls — Exercise 0.2
 *
 * Props: { page, totalPages, onPageChange }.
 *
 * Renders Previous, numbered page buttons, and Next. All buttons use
 * .page-btn (44px x 44px touch target). Prev disabled on page 1; Next
 * disabled on totalPages. Active page gets aria-current="page".
 */

export function PaginationControls({ page, totalPages, onPageChange }) {
  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  return (
    <nav className="pagination-bar" aria-label="Pagination">
      <button
        type="button"
        className="page-btn"
        aria-label="Previous page"
        disabled={isFirstPage}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>

      {[...Array(totalPages)].map((_, index) => {
        const pageNumber = index + 1;
        const isActive = pageNumber === page;
        return (
          <button
            type="button"
            key={pageNumber}
            className="page-btn"
            aria-label={`Page ${pageNumber}`}
            aria-current={isActive ? 'page' : undefined}
            disabled={isActive}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </button>
        );
      })}

      <button
        type="button"
        className="page-btn"
        aria-label="Next page"
        disabled={isLastPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
