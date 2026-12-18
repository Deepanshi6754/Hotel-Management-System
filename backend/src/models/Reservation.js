import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    reservationNumber: { type: String, required: true, unique: true, trim: true },
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'RoomType', required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    adults: { type: Number, required: true, min: 1, default: 1 },
    children: { type: Number, min: 0, default: 0 },
    nights: { type: Number, required: true, min: 1 },
    rate: { type: Number, required: true, min: 0 },
    discount: { type: Number, min: 0, default: 0 },
    taxes: { type: Number, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'refunded'],
      default: 'pending',
    },
    reservationStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'],
      default: 'confirmed',
    },
    specialRequests: { type: String, trim: true, maxlength: 1000, default: '' },
    bookingSource: {
      type: String,
      enum: ['direct', 'website', 'walk_in', 'ota', 'corporate', 'phone'],
      default: 'direct',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

reservationSchema.index({ hotelId: 1, reservationStatus: 1, checkInDate: 1 });
reservationSchema.index({ hotelId: 1, roomId: 1, checkInDate: 1, checkOutDate: 1 });
reservationSchema.index({ hotelId: 1, guestId: 1 });

export default mongoose.model('Reservation', reservationSchema);
