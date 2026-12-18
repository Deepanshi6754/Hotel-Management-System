export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-[#64748B]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E6E1D6] border-t-[#C89B3C]" />
      <span className="text-xs font-medium tracking-wide uppercase">{label}</span>
    </div>
  );
}
