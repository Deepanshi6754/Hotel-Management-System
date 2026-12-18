const VARIANT_CLASSES = {
  default: 'border-[#E6E1D6] bg-[#F8F6F1] text-[#475569]',
  neutral: 'border-[#E6E1D6] bg-[#F8F6F1] text-[#475569]',
  primary: 'border-[#D3DAE6] bg-[#EFF3F9] text-[#0F1E36]',
  gold: 'border-[#EAD8AD] bg-[#FAF3E1] text-[#8F681B]',
  success: 'border-[#CDE7D8] bg-[#EEF9F2] text-[#166534]',
  warning: 'border-[#F3DFB1] bg-[#FEF8E8] text-[#9A5B13]',
  danger: 'border-[#F4CACA] bg-[#FDF1F1] text-[#B91C1C]',
  info: 'border-[#CFE1F5] bg-[#EFF6FF] text-[#1D4ED8]',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide capitalize ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`}
    >
      {children}
    </span>
  );
}
