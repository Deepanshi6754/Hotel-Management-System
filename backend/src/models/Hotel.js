import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    hotelName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String, default: '' },
    description: { type: String, trim: true, maxlength: 1200, default: '' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    address: { type: addressSchema, default: () => ({}) },
    hotelType: {
      type: String,
      enum: ['luxury', 'boutique', 'resort', 'business', 'budget', 'hostel', 'serviced_apartment', 'other'],
      default: 'boutique',
    },
    starRating: { type: Number, min: 1, max: 5, default: 4 },
    checkInTime: {
      type: String,
      default: '14:00',
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'],
    },
    checkOutTime: {
      type: String,
      default: '11:00',
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'],
    },
    currency: { type: String, trim: true, uppercase: true, default: 'USD' },
    timezone: { type: String, trim: true, default: 'UTC' },
    taxSettings: {
      taxEnabled: { type: Boolean, default: true },
      taxName: { type: String, trim: true, default: 'Occupancy & VAT Tax' },
      taxRate: { type: Number, min: 0, max: 100, default: 12 },
      taxNumber: { type: String, trim: true, default: '' },
      serviceChargeEnabled: { type: Boolean, default: false },
      serviceChargeRate: { type: Number, min: 0, max: 100, default: 0 },
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending', 'suspended'],
      default: 'active',
    },
    subscriptionPlan: {
      type: String,
      enum: ['starter', 'growth', 'enterprise'],
      default: 'starter',
    },
  },
  { timestamps: true }
);

hotelSchema.index({ ownerId: 1 });
hotelSchema.index({ status: 1 });

export default mongoose.model('Hotel', hotelSchema);
