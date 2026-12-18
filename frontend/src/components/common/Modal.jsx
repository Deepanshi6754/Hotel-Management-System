import { X } from 'lucide-react';

const MAX_WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({ isOpen, open, onClose, title, subtitle, children, size = 'md', maxWidth }) {
  const visible = isOpen ?? open;
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/55 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_24px_60px_rgba(15,30,54,0.22)] ${
          maxWidth || MAX_WIDTHS[size] || MAX_WIDTHS.md
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EFECE4] bg-[#FAF8F4] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-[#0F1E36]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-[#64748B] transition-colors hover:bg-[#EFECE4] hover:text-[#0F1E36]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
