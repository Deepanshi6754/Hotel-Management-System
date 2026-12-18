export default function StatCard({
  label,
  title,
  value,
  hint,
  subtitle,
  icon: Icon,
  trend,
  tone,
  className = '',
}) {
  const displayLabel = label || title;
  const displayHint = hint || subtitle;

  return (
    <div
      className={`group rounded-2xl border border-[#E6E1D6] bg-white p-5 shadow-[0_1px_2px_rgba(15,30,54,0.03),0_6px_18px_rgba(15,30,54,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6CCB8] hover:shadow-[0_10px_28px_rgba(15,30,54,0.06)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.1em] text-[#64748B] uppercase">
            {displayLabel}
          </p>
          <p className="mt-2 font-display text-xl leading-tight font-semibold tracking-tight break-words text-[#0F1E36] tabular-nums sm:text-2xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EFE7D6] transition-colors group-hover:bg-[#0F1E36] group-hover:text-[#C89B3C] ${
              tone || 'bg-[#FAF6EC] text-[#A47C25]'
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>
      {(displayHint || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F4F0E8] pt-2.5 text-xs">
          {displayHint && <span className="truncate text-[#64748B]">{displayHint}</span>}
          {trend && <span className="shrink-0 font-semibold text-[#15803D] tabular-nums">{trend}</span>}
        </div>
      )}
    </div>
  );
}
