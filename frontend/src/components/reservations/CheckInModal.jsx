import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Select from '../common/Select';
import Input from '../common/Input';
import Button from '../common/Button';

export default function CheckInModal({ isOpen, onClose, reservation, rooms = [], onConfirm, loading }) {
  const [roomId, setRoomId] = useState('');
  const [idVerified, setIdVerified] = useState(true);
  const [idProofType, setIdProofType] = useState('passport');
  const [idProofNumber, setIdProofNumber] = useState('');
  const [depositAmount, setDepositAmount] = useState(0);
  const [depositMethod, setDepositMethod] = useState('card');

  useEffect(() => {
    if (isOpen && reservation) {
      setRoomId(reservation.roomId?._id || reservation.roomId || '');
      setIdProofType(reservation.guestId?.idProofType || 'passport');
      setIdProofNumber(reservation.guestId?.idProofNumber || '');
      setDepositAmount(0);
    }
  }, [isOpen, reservation]);

  const matchingRooms = rooms.filter(
    (r) =>
      ['available', 'reserved'].includes(r.status) &&
      (!reservation?.roomTypeId ||
        String(r.roomTypeId?._id || r.roomTypeId) === String(reservation.roomTypeId?._id || reservation.roomTypeId))
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm?.({
      reservationId: reservation._id,
      roomId,
      idVerified,
      idProofType,
      idProofNumber,
      depositAmount: Number(depositAmount || 0),
      depositMethod,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Check-In: ${reservation?.reservationNumber || ''}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-[#64748B]">
          Guest:{' '}
          <strong className="text-[#0F1E36]">
            {reservation?.guestId?.firstName} {reservation?.guestId?.lastName}
          </strong>
        </p>

        <Select
          label="Assign Room"
          placeholder="Choose available room"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          options={matchingRooms.map((r) => ({
            value: r._id,
            label: `Room ${r.roomNumber} (Floor ${r.floor}) — ${r.status}`,
          }))}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="ID Proof Type"
            placeholder=""
            value={idProofType}
            onChange={(e) => setIdProofType(e.target.value)}
            options={[
              { value: 'passport', label: 'Passport' },
              { value: 'national_id', label: 'National ID' },
              { value: 'drivers_license', label: 'Driver License' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <Input
            label="ID Number"
            value={idProofNumber}
            onChange={(e) => setIdProofNumber(e.target.value)}
            placeholder="ID Document #"
          />
          <Input
            label="Security Deposit / Advance"
            type="number"
            step="0.01"
            min="0"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
          />
          <Select
            label="Deposit Method"
            placeholder=""
            value={depositMethod}
            onChange={(e) => setDepositMethod(e.target.value)}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'upi', label: 'UPI' },
              { value: 'bank_transfer', label: 'Bank Transfer' },
            ]}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-[#1E293B]">
          <input
            type="checkbox"
            checked={idVerified}
            onChange={(e) => setIdVerified(e.target.checked)}
            className="h-4 w-4 rounded border-[#E5E2DA] text-[#C89B3C]"
          />
          <span>Government photo ID verified at front desk</span>
        </label>

        <div className="flex flex-wrap justify-end gap-2 border-t border-[#E6E1D6] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Complete Check-In
          </Button>
        </div>
      </form>
    </Modal>
  );
}
