import mongoose from 'mongoose';

export const ROOM_STATUSES = [
  'available',
  'occupied',
  'reserved',
  'cleaning',
  'dirty',
  'maintenance',
  'out_of_service',
];

export const HOUSEKEEPING_STATUSES = ['clean', 'dirty', 'cleaning', 'inspected', 'ready'];

const roomSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    roomNumber: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'RoomType', required: true },
    floor: { type: String, trim: true, default: '1' },
    status: {
      type: String,
      enum: ROOM_STATUSES,
      default: 'available',
    },
    housekeepingStatus: {
      type: String,
      enum: HOUSEKEEPING_STATUSES,
      default: 'clean',
    },
    maintenanceStatus: {
      type: String,
      enum: ['none', 'minor', 'critical'],
      default: 'none',
    },
    currentGuest: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', default: null },
    currentReservation: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', default: null },
    amenities: [{ type: String, trim: true }],
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

roomSchema.index({ hotelId: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ hotelId: 1, status: 1, isArchived: 1 });
roomSchema.index({ hotelId: 1, roomTypeId: 1 });
roomSchema.index({ hotelId: 1, floor: 1 });

export default mongoose.model('Room', roomSchema);
