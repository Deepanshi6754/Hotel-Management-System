import { RotateCcw, Search } from 'lucide-react';

export default function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  onReset,
  children,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E6E1D6] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,30,54,0.03)]">
      {onSearchChange && (
        <div className="relative min-w-0 flex-1 basis-52">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
          />
          <input
            type="search"
            value={searchValue || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full min-w-0 rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] py-2 pr-3.5 pl-10 text-sm text-[#0F1E36] transition-colors outline-none placeholder:text-[#94A3B8] focus:border-[#0F1E36] focus:bg-white focus:ring-2 focus:ring-[#C89B3C]/20"
          />
        </div>
      )}
      {children && <div className="flex min-w-0 flex-wrap items-center gap-2.5">{children}</div>}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#475569] transition-colors hover:border-[#C89B3C] hover:text-[#0F1E36]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      )}
    </div>
  );
}
