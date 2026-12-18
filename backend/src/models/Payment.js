import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    amount: { type: Number, required: true, min: 0.01 },
    method: {
      type: String,
      enum: ['cash', 'card', 'upi', 'bank_transfer', 'online'],
      default: 'cash',
    },
    transactionReference: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['completed', 'pending', 'failed', 'refunded'],
      default: 'completed',
    },
    paidAt: { type: Date, default: Date.now },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

paymentSchema.index({ hotelId: 1, invoiceId: 1 });
paymentSchema.index({ hotelId: 1, paidAt: -1 });

export default mongoose.model('Payment', paymentSchema);
