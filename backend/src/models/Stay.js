import mongoose from 'mongoose';

const staySchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true, unique: true },
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'RoomType', required: true },
    actualCheckInAt: { type: Date, default: Date.now },
    actualCheckOutAt: { type: Date, default: null },
    idVerified: { type: Boolean, default: false },
    idProofType: { type: String, default: '' },
    idProofNumber: { type: String, default: '' },
    depositAmount: { type: Number, min: 0, default: 0 },
    checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    checkedOutBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['active', 'checked_out'],
      default: 'active',
    },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

staySchema.index({ hotelId: 1, status: 1 });
staySchema.index({ hotelId: 1, roomId: 1, status: 1 });
staySchema.index({ hotelId: 1, guestId: 1 });

export default mongoose.model('Stay', staySchema);
