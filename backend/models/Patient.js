const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'unknown'],
  },
  bloodType: {
    type: String,
    trim: true,
  },
  doctors: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
});

patientSchema.index({ doctors: 1 });

module.exports = mongoose.model('Patient', patientSchema);
