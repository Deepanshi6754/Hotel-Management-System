import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { formatCurrency } from '../../utils/formatCurrency';

export default function CheckOutModal({ isOpen, onClose, stay, invoice, currency = 'USD', onConfirm, loading }) {
  const [discount, setDiscount] = useState(0);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [transactionReference, setTransactionReference] = useState('');

  useEffect(() => {
    if (isOpen && invoice) {
      setDiscount(invoice.discount || 0);
      setPaymentAmount(invoice.balanceDue || 0);
      setTransactionReference('');
    }
  }, [isOpen, invoice]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm?.({
      stayId: stay._id,
      discount: Number(discount || 0),
      paymentAmount: Number(paymentAmount || 0),
      paymentMethod,
      transactionReference,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Check-Out: Room ${stay?.roomId?.roomNumber || ''}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {invoice && (
          <div className="space-y-1.5 rounded-xl border border-[#E5E2DA] bg-[#F8F6F1] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Invoice #{invoice.invoiceNumber}</span>
              <span className="font-semibold">{formatCurrency(invoice.totalAmount, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Already Paid</span>
              <span className="text-emerald-700">{formatCurrency(invoice.amountPaid, currency)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5E2DA] pt-1.5 text-sm font-bold text-[#0F1E36]">
              <span>Balance Due</span>
              <span>{formatCurrency(invoice.balanceDue, currency)}</span>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Discount (if authorized)"
            type="number"
            step="0.01"
            min="0"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
          <Input
            label="Settlement Payment Amount"
            type="number"
            step="0.01"
            min="0"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
          />
          <Select
            label="Payment Method"
            placeholder=""
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'upi', label: 'UPI' },
              { value: 'bank_transfer', label: 'Bank Transfer' },
              { value: 'online', label: 'Online' },
            ]}
          />
          <Input
            label="Transaction Reference"
            value={transactionReference}
            onChange={(e) => setTransactionReference(e.target.value)}
            placeholder="Optional receipt/auth #"
          />
        </div>

        <p className="text-xs text-[#64748B]">
          Completing check-out will issue the final invoice and automatically mark Room {stay?.roomId?.roomNumber} as <strong>Cleaning Required</strong>.
        </p>

        <div className="flex flex-wrap justify-end gap-2 border-t border-[#E6E1D6] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Finalize Check-Out
          </Button>
        </div>
      </form>
    </Modal>
  );
}
