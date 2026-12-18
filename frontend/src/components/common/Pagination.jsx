import Button from './Button';

export default function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E1D6] pt-4">
      <span className="text-xs font-medium text-[#64748B] tabular-nums">
        Page <span className="font-semibold text-[#0F1E36]">{page}</span> of{' '}
        <span className="font-semibold text-[#0F1E36]">{totalPages}</span>
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
