import mongoose from 'mongoose';

const roomTypeSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    basePrice: { type: Number, required: true, min: 0 },
    maxAdults: { type: Number, required: true, min: 1, max: 20, default: 2 },
    maxChildren: { type: Number, min: 0, max: 20, default: 1 },
    bedType: {
      type: String,
      enum: ['single', 'double', 'queen', 'king', 'twin', 'bunk', 'suite'],
      default: 'queen',
    },
    bedCount: { type: Number, min: 1, max: 10, default: 1 },
    roomSize: { type: Number, min: 0, default: 250 },
    amenities: [{ type: String, trim: true }],
    images: [{ type: String, trim: true }],
    taxCategory: { type: String, trim: true, default: 'standard' },
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }
);

roomTypeSchema.index({ hotelId: 1, slug: 1 }, { unique: true });
roomTypeSchema.index({ hotelId: 1, status: 1 });

export default mongoose.model('RoomType', roomTypeSchema);
