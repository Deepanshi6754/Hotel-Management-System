const VARIANTS = {
  primary:
    'bg-[#0F1E36] text-[#F8F6F1] hover:bg-[#192F52] shadow-xs active:scale-[0.99] focus-visible:ring-[#C89B3C]',
  secondary:
    'bg-[#F2EFE8] text-[#0F1E36] hover:bg-[#E7E1D5] border border-[#E6E1D6] focus-visible:ring-[#C89B3C]',
  gold:
    'bg-[#C89B3C] text-[#0F1E36] font-semibold hover:bg-[#B88C2F] shadow-xs active:scale-[0.99] focus-visible:ring-[#0F1E36]',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] shadow-xs focus-visible:ring-[#B91C1C]',
  outline:
    'border border-[#DDD6C7] bg-white text-[#0F1E36] hover:border-[#C89B3C] hover:bg-[#FBF9F5] focus-visible:ring-[#C89B3C]',
  ghost:
    'bg-transparent text-[#475569] hover:bg-[#F2EFE8] hover:text-[#0F1E36] focus-visible:ring-[#C89B3C]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-sm rounded-xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center font-medium tracking-[0.005em] whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
