import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    itemType: {
      type: String,
      enum: ['room_charge', 'service', 'extra_bed', 'laundry', 'food', 'other'],
      default: 'service',
    },
    description: { type: String, required: true, trim: true, maxlength: 200 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    taxable: { type: Boolean, default: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

invoiceItemSchema.index({ hotelId: 1, invoiceId: 1 });

export default mongoose.model('InvoiceItem', invoiceItemSchema);
