export default function Table({
  columns = [],
  data = [],
  onRowClick,
  emptyText,
  emptyMessage = 'No records found',
  keyField = '_id',
}) {
  const emptyDisplay = emptyText || emptyMessage;
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_1px_2px_rgba(15,30,54,0.03)]">
      <table className="min-w-full divide-y divide-[#EFECE4] text-left text-sm">
        <thead className="bg-[#FAF8F4]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key || col.label}
                scope="col"
                className={`px-3.5 py-3 text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap text-[#64748B] uppercase ${
                  col.align === 'right' ? 'text-right' : ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3EFE7] bg-white">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length || 1} className="px-4 py-12 text-center text-sm text-[#64748B]">
                {emptyDisplay}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row[keyField] || row.id || idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-[#FAF7F0]'
                    : 'hover:bg-[#FCFBF8]'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key || col.label}
                    className={`px-3.5 py-3 text-[13.5px] whitespace-nowrap text-[#1E293B] ${
                      col.align === 'right' ? 'text-right tabular-nums' : ''
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
