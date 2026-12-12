const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
    index: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  reason: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled',
  },
});

// Prevent two patients from taking the same active slot, including concurrent requests.
appointmentSchema.index({ doctor: 1, date: 1 }, { unique: true, partialFilterExpression: { status: 'scheduled' } });

module.exports = mongoose.model('Appointment', appointmentSchema);
