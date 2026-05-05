const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  profile: {
    age: Number,
    weight: Number,
    height: Number,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    activityLevel: { type: String, default: 'moderately_active' },
    allergies: [String],
  },
  preferences: {
    defaultDiet: { type: String, default: 'no_restriction' },
    spiceLevel: { type: String, default: 'medium' },
  },
  totalSessions: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', UserSchema);
