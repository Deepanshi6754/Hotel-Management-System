import mongoose from 'mongoose';

const guestSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    firstName: { type: String, required: true, trim: true, maxlength: 60 },
    lastName: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    dateOfBirth: { type: Date, default: null },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say', ''], default: '' },
    nationality: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    idProofType: {
      type: String,
      enum: ['passport', 'national_id', 'drivers_license', 'other', ''],
      default: '',
    },
    idProofNumber: { type: String, trim: true, default: '' },
    emergencyContact: {
      name: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      relation: { type: String, trim: true, default: '' },
    },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    totalStays: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    outstandingBalance: { type: Number, default: 0, min: 0 },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

guestSchema.index({ hotelId: 1, phone: 1 });
guestSchema.index({ hotelId: 1, email: 1 });
guestSchema.index({ hotelId: 1, isArchived: 1, lastName: 1, firstName: 1 });

export default mongoose.model('Guest', guestSchema);
