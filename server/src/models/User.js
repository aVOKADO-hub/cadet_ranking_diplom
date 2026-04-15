import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// XP thresholds per level (index = level-1)
export const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500, 7500];

export const LEVEL_TITLES = [
  'Рекрут', 'Курсант', 'Єфрейтор', 'Молодший сержант',
  'Сержант', 'Старший сержант', 'Штаб-сержант',
  'Молодший лейтенант', 'Лейтенант', 'Старший лейтенант', 'Капітан'
];

export const getLevel = (xp) => {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) { level = i + 1; break; }
  }
  return Math.min(level, LEVEL_THRESHOLDS.length);
};

export const getXpForNextLevel = (xp) => {
  const level = getLevel(xp);
  return LEVEL_THRESHOLDS[level] ?? null; // null = max level
};

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    callsign: { type: String, required: true, unique: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role:     { type: String, enum: ['cadet', 'officer', 'admin'], default: 'cadet' },
    unit:     { type: String, default: '' },

    xp:    { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1 },

    avatar:       { type: String, default: '' },
    achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Auto-recalculate level when xp changes
userSchema.pre('save', function (next) {
  if (this.isModified('xp')) {
    this.level = getLevel(this.xp);
  }
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Adds computed fields for frontend progress bar
userSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.password;
  const lvl = obj.level;
  obj.title = LEVEL_TITLES[lvl - 1] ?? 'Легенда';
  obj.xpForNext = getXpForNextLevel(this.xp);
  obj.xpProgress = this.xp - LEVEL_THRESHOLDS[lvl - 1];
  obj.xpNeeded = (obj.xpForNext ?? this.xp) - LEVEL_THRESHOLDS[lvl - 1];
  obj.progressPercent = obj.xpNeeded > 0
    ? Math.round((obj.xpProgress / obj.xpNeeded) * 100)
    : 100;
  return obj;
};

export default mongoose.model('User', userSchema);
