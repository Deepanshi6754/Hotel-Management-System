import mongoose from 'mongoose';

const maintenanceRequestSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    issue: {
      type: String,
      enum: ['plumbing', 'electrical', 'ac', 'furniture', 'appliance', 'other'],
      default: 'other',
    },
    title: { type: String, trim: true, maxlength: 140, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['reported', 'assigned', 'in_progress', 'resolved', 'closed'],
      default: 'reported',
    },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    resolvedAt: { type: Date, default: null },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

maintenanceRequestSchema.index({ hotelId: 1, status: 1, priority: 1 });
maintenanceRequestSchema.index({ hotelId: 1, roomId: 1 });

export default mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
