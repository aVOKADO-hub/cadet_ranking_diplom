import mongoose from 'mongoose';

const xpLogSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount:    { type: Number, required: true }, // negative = penalty
    reason:    { type: String, required: true },
    type: {
      type: String,
      enum: ['task', 'achievement', 'manual', 'penalty'],
      default: 'manual',
    },
    grantedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    relatedTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  },
  { timestamps: true }
);

// Index for fast user history queries
xpLogSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('XpLog', xpLogSchema);
