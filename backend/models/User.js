const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Optional professional contact/profile fields for doctor accounts.
    phone: { type: String, trim: true, default: '' },
    specialty: { type: String, trim: true, default: '' },
    experience: { type: Number, min: 0, default: 0 },
    address: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    // Weekly clinic hours in the doctor's local timezone. dayOfWeek: 0=Sunday ... 6=Saturday.
    weeklyAvailability: {
      type: [{
        dayOfWeek: { type: Number, min: 0, max: 6, required: true },
        periods: [{ name: { type: String, enum: ['morning', 'afternoon', 'evening'], default: 'morning' }, start: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ }, end: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ } }],
      }],
      default: [],
    },
    appointmentDuration: { type: Number, min: 10, max: 120, default: 30 },
    clinicTimeZone: { type: String, trim: true, default: 'Africa/Cairo' },
    passwordChangedAt: Date,
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) {
    // Subtract 1s so tokens issued right after password change remain valid
    this.passwordChangedAt = new Date(Date.now() - 1000);
  }
});

/**
 * Compare a plaintext password candidate against a stored bcrypt hash.
 * @param {string} plain
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
userSchema.methods.correctPassword = function (plain, hash) {
  return bcrypt.compare(plain, hash);
};

module.exports = mongoose.model('User', userSchema);
