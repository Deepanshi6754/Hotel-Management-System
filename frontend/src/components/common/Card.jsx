export function CardHeader({ children, className = '' }) {
  return <div className={`border-b border-[#EFECE4] px-5 py-4 sm:px-6 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return (
    <h2 className={`font-display text-lg font-semibold tracking-tight text-[#0F1E36] ${className}`}>
      {children}
    </h2>
  );
}

export function CardDescription({ children, className = '' }) {
  return <p className={`mt-0.5 text-xs text-[#64748B] ${className}`}>{children}</p>;
}

export function CardContent({ children, className = '' }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}

export default function Card({ children, title, subtitle, action, className = '', noPadding = false }) {
  return (
    <section
      className={`rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_1px_2px_rgba(15,30,54,0.03),0_8px_24px_rgba(15,30,54,0.03)] transition-colors ${className}`}
    >
      {(title || action || subtitle) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE4] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-lg font-semibold tracking-tight text-[#0F1E36]">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>}
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5 sm:p-6'}>{children}</div>
    </section>
  );
}
