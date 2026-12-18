export default function EmptyState({ icon: Icon, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD8CA] bg-[#FCFBF8] px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAE2D3] bg-[#F8F6F1] text-[#A47C25]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-[#0F1E36]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
