const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  readAt: { type: Date, default: null },
}, { timestamps: { createdAt: true, updatedAt: false } });

messageSchema.index({ patient: 1, doctor: 1, createdAt: -1 });
module.exports = mongoose.model('Message', messageSchema);
