import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ['laundry', 'airport_pickup', 'room_service', 'extra_bed', 'breakfast', 'spa', 'parking', 'other'],
      default: 'other',
    },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    price: { type: Number, required: true, min: 0 },
    taxable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceSchema.index({ hotelId: 1, category: 1, isActive: 1 });

export default mongoose.model('Service', serviceSchema);
