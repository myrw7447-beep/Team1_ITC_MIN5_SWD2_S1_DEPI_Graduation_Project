const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female'] },
    bloodType: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

patientSchema.index({ doctors: 1 });
patientSchema.plugin(toJSONPlugin);

module.exports = mongoose.model('Patient', patientSchema);
