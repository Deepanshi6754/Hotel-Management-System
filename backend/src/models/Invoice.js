import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
    stayId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stay', default: null },
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    subtotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    balanceDue: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'refunded'],
      default: 'unpaid',
    },
    status: {
      type: String,
      enum: ['draft', 'issued', 'partially_paid', 'paid', 'cancelled'],
      default: 'issued',
    },
    issuedAt: { type: Date, default: Date.now },
    dueDate: { type: Date, default: null },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

invoiceSchema.index({ hotelId: 1, status: 1 });
invoiceSchema.index({ hotelId: 1, reservationId: 1 });
invoiceSchema.index({ hotelId: 1, guestId: 1 });

export default mongoose.model('Invoice', invoiceSchema);
