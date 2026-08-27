interface TicketPaginationProps {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
}

function TicketPagination({
  page,
  totalPages,
  onPrevious,
  onNext,
}: TicketPaginationProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <button
        disabled={page <= 1}
        onClick={onPrevious}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ← Previous
      </button>

      <span className="text-sm text-slate-500">
        Page{" "}
        <span className="font-medium text-slate-900">
          {page}
        </span>{" "}
        of{" "}
        <span className="font-medium text-slate-900">
          {totalPages}
        </span>
      </span>

      <button
        disabled={page >= totalPages}
        onClick={onNext}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next →
      </button>
    </div>
  );
}

export default TicketPagination;