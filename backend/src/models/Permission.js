import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    module: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

permissionSchema.index({ module: 1 });

export default mongoose.model('Permission', permissionSchema);
