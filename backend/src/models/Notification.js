import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    type: {
      type: String,
      enum: [
        'reservation',
        'cancellation',
        'check_in',
        'check_out',
        'housekeeping',
        'maintenance',
        'payment',
        'system',
      ],
      default: 'system',
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
    metadata: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

notificationSchema.index({ hotelId: 1, isRead: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
