import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true },
    description: { type: String, required: true },
    icon:        { type: String, default: '🏅' },
    category: {
      type: String,
      enum: ['combat', 'academic', 'leadership', 'special'],
      default: 'special',
    },
    xpBonus:   { type: Number, default: 0 },
    condition: { type: String, default: '' },
    awardedTo: [
      {
        user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        awardedAt: { type: Date, default: Date.now },
        awardedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);
