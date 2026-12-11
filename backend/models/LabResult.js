const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  testName: {
    type: String,
    required: true,
    trim: true,
  },
  // Numeric fields are optional: with value + reference range the status is computed
  // by the server; otherwise the doctor supplies `valueText` and a manual status.
  value: Number,
  unit: {
    type: String,
    trim: true,
  },
  referenceMin: Number,
  referenceMax: Number,
  valueText: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    enum: ['completed', 'pending'],
    default: 'completed',
  },
  status: {
    type: String,
    enum: ['normal', 'high', 'low', 'pending'],
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  orderedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
});

labResultSchema.index({ patient: 1, date: -1 });

module.exports = mongoose.model('LabResult', labResultSchema);
