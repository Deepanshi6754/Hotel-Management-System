import mongoose from 'mongoose';

const housekeepingTaskSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    taskType: {
      type: String,
      enum: ['daily_cleaning', 'checkout_cleaning', 'deep_clean', 'inspection', 'turndown'],
      default: 'daily_cleaning',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in_progress', 'completed', 'inspected'],
      default: 'pending',
    },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    completedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

housekeepingTaskSchema.index({ hotelId: 1, status: 1, priority: 1 });
housekeepingTaskSchema.index({ hotelId: 1, roomId: 1 });
housekeepingTaskSchema.index({ hotelId: 1, assignedTo: 1 });

export default mongoose.model('HousekeepingTask', housekeepingTaskSchema);
