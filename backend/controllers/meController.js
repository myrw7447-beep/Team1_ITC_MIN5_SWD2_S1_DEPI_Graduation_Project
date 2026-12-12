const Patient = require('../models/Patient');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { sendResponse } = require('../utils/sendResponse');

exports.profile = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id)
    .populate('user', 'name email phone')
    .populate('doctors', 'name email specialty phone');
  sendResponse(res, 200, { patient });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const patient = await Patient.findById(req.patient.id);
  if (!patient) return next(new AppError('Patient profile not found', 404));

  const userUpdates = {};
  for (const key of ['name', 'email', 'phone']) {
    if (req.body[key] !== undefined) userUpdates[key] = req.body[key];
  }
  if (userUpdates.email) userUpdates.email = userUpdates.email.toLowerCase().trim();

  if (Object.keys(userUpdates).length) {
    await User.findByIdAndUpdate(req.user.id, userUpdates, { new: true, runValidators: true });
  }
  for (const key of ['dateOfBirth', 'gender', 'bloodType']) {
    if (req.body[key] !== undefined) patient[key] = req.body[key];
  }
  await patient.save();

  const updated = await Patient.findById(patient.id)
    .populate('user', 'name email phone')
    .populate('doctors', 'name email specialty phone');
  sendResponse(res, 200, { patient: updated });
});
