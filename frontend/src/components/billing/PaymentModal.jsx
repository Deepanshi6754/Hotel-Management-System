import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import Alert from '../common/Alert';

const METHOD_OPTIONS = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'upi', label: 'UPI / Instant Pay' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'online', label: 'Online Payment' },
];

export default function PaymentModal({
  isOpen,
  onClose,
  invoice,
  currency = 'USD',
  onSubmit,
  saving = false,
}) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('card');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && invoice) {
      setAmount(invoice.balanceDue > 0 ? String(invoice.balanceDue) : '');
      setMethod('card');
      setTransactionReference('');
      setNotes('');
      setError('');
    }
  }, [isOpen, invoice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError('Payment amount must be greater than zero.');
      return;
    }
    if (invoice && numAmount > Number(invoice.balanceDue || 0) + 0.01) {
      setError(`Payment exceeds balance due (${currency} ${Number(invoice.balanceDue || 0).toFixed(2)}).`);
      return;
    }
    await onSubmit?.({
      invoiceId: invoice?._id,
      amount: numAmount,
      method,
      transactionReference: transactionReference.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Record Payment — ${invoice?.invoiceNumber || ''}`} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {invoice && (
          <div className="rounded-xl border border-[#E5E2DA] bg-[#F8F6F1] p-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Guest</span>
              <span className="font-semibold text-[#0F1E36]">
                {invoice.guestId?.firstName ? `${invoice.guestId.firstName} ${invoice.guestId.lastName || ''}`.trim() : 'Guest'}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[#64748B]">Invoice Total</span>
              <span className="font-medium text-[#1E293B]">{currency} {Number(invoice.totalAmount || 0).toFixed(2)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-[#E5E2DA] pt-1.5">
              <span className="font-medium text-[#0F1E36]">Balance Due</span>
              <span className="font-bold text-[#C89B3C]">{currency} {Number(invoice.balanceDue || 0).toFixed(2)}</span>
            </div>
          </div>
        )}

        {error && <Alert variant="danger" title="Validation Error">{error}</Alert>}

        <Input
          label={`Payment Amount (${currency})`}
          type="number"
          step="0.01"
          min="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <Select
          label="Payment Method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          options={METHOD_OPTIONS}
          placeholder=""
        />

        <Input
          label="Transaction Reference"
          placeholder="POS receipt ID, UTR, or auth code"
          value={transactionReference}
          onChange={(e) => setTransactionReference(e.target.value)}
        />

        <Textarea
          label="Notes"
          rows={2}
          placeholder="Optional payment remarks..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white hover:bg-[#193056]">
            <CreditCard className="h-4 w-4" />
            Record Payment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
