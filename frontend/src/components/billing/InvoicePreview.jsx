import { Printer, Receipt } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';

const STATUS_BADGE = {
  draft: 'neutral',
  issued: 'danger',
  unpaid: 'danger',
  partially_paid: 'warning',
  paid: 'success',
  cancelled: 'neutral',
  refunded: 'info',
};

export default function InvoicePreview({ invoice, items = [], hotel }) {
  if (!invoice) return null;

  const currency = hotel?.currency || 'USD';
  const fmt = (v) => `${currency} ${Number(v || 0).toFixed(2)}`;

  return (
    <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-xs print:border-none print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E2DA] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#C89B3C]" />
            <h2 className="text-xl font-bold text-[#0F1E36]">{hotel?.hotelName || 'HotelEase Property'}</h2>
          </div>
          {hotel?.address?.city && (
            <p className="mt-1 text-xs text-[#64748B]">
              {[hotel.address.street, hotel.address.city, hotel.address.state, hotel.address.country]
                .filter(Boolean)
                .join(', ')}
            </p>
          )}
          <p className="mt-0.5 text-xs text-[#64748B]">
            {hotel?.email} {hotel?.phone ? `• ${hotel.phone}` : ''}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Folio / Invoice</p>
          <p className="mt-0.5 text-lg font-bold text-[#0F1E36]">{invoice.invoiceNumber}</p>
          <div className="mt-1.5 flex items-center justify-end gap-2">
            <Badge variant={STATUS_BADGE[invoice.status] || 'neutral'}>
              {String(invoice.status || '').replace(/_/g, ' ')}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              className="print:hidden"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 rounded-xl bg-[#F8F6F1] p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Billed To</p>
          <p className="mt-1 font-semibold text-[#0F1E36]">
            {invoice.guestId?.firstName ? `${invoice.guestId.firstName} ${invoice.guestId.lastName || ''}`.trim() : 'Guest'}
          </p>
          {invoice.guestId?.email && <p className="text-xs text-[#64748B]">{invoice.guestId.email}</p>}
          {invoice.guestId?.phone && <p className="text-xs text-[#64748B]">{invoice.guestId.phone}</p>}
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Stay Reference</p>
          <p className="mt-1 font-medium text-[#1E293B]">
            Reservation: {invoice.reservationId?.reservationNumber || '—'}
          </p>
          <p className="text-xs text-[#64748B]">
            Issued: {invoice.issuedAt ? new Date(invoice.issuedAt).toLocaleDateString() : '—'}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E2DA] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th className="py-2.5 pr-4">Description</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3 text-right">Qty</th>
              <th className="py-2.5 px-3 text-right">Unit Price</th>
              <th className="py-2.5 pl-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EFEA]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-xs text-[#64748B]">
                  No line items on this invoice yet.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td className="py-2.5 pr-4 font-medium text-[#1E293B]">{item.description}</td>
                  <td className="py-2.5 px-3 text-xs capitalize text-[#64748B]">
                    {String(item.itemType || 'service').replace(/_/g, ' ')}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#1E293B]">{item.quantity}</td>
                  <td className="py-2.5 px-3 text-right text-[#1E293B]">{fmt(item.unitPrice)}</td>
                  <td className="py-2.5 pl-3 text-right font-semibold text-[#0F1E36]">{fmt(item.totalPrice ?? item.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex justify-end border-t border-[#E5E2DA] pt-4">
        <div className="w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between text-[#64748B]">
            <span>Subtotal</span>
            <span>{fmt(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>Tax ({invoice.taxRate || 0}%)</span>
            <span>{fmt(invoice.tax ?? invoice.taxAmount)}</span>
          </div>
          {Number(invoice.discount) > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>- {fmt(invoice.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#E5E2DA] pt-2 text-base font-bold text-[#0F1E36]">
            <span>Grand Total</span>
            <span>{fmt(invoice.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-700">
            <span>Paid</span>
            <span>{fmt(invoice.amountPaid ?? invoice.paidAmount)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-[#C89B3C]">
            <span>Balance Due</span>
            <span>{fmt(invoice.balanceDue)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
