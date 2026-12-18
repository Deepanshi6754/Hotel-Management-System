export default function Footer() {
  return (
    <footer className="border-t border-[#E6E1D6] bg-white/80 px-6 py-3.5 text-xs text-[#64748B]">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 sm:flex-row">
        <span className="font-medium text-[#0F1E36]">HotelEase Hospitality Cloud</span>
        <span className="text-center text-[11px] tracking-wide">
          Multi-Tenant Operations • Reservations • Concierge • Folios & Analytics
        </span>
      </div>
    </footer>
  );
}
