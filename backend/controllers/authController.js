const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/sendResponse');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

/**
 * Register a new patient account and linked Patient medical profile.
 * Role is always forced to 'patient' server-side.
 */
exports.register = catchAsync(async (req, res) => {
  const { name, email, password, dateOfBirth, gender, bloodType } = req.body;

  const user = await User.create({
    name,
    email,
    password,
    role: 'patient',
  });

  try {
    await Patient.create({
      user: user.id,
      dateOfBirth,
      gender,
      bloodType,
    });
  } catch (err) {
    // Avoid leaving an orphaned User without a Patient profile
    await User.findByIdAndDelete(user.id);
    throw err;
  }

  sendResponse(res, 201, {
    token: signToken(user.id),
    user,
  });
});

/**
 * Authenticate an active user and return a signed JWT.
 */
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !user.isActive || !(await user.correctPassword(password, user.password))) {
    return next(new AppError('Email or password is incorrect', 401));
  }

  sendResponse(res, 200, {
    token: signToken(user.id),
    user,
  });
});

/**
 * Return the currently authenticated user's profile.
 */
exports.me = (req, res) => {
  sendResponse(res, 200, { user: req.user });
};

/**
 * Update the authenticated user's password and issue a fresh JWT.
 */
exports.updatePassword = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.correctPassword(req.body.currentPassword, user.password))) {
    return next(new AppError('Current password is incorrect', 401));
  }

  user.password = req.body.newPassword;
  await user.save();

  sendResponse(res, 200, {
    token: signToken(user.id),
  });
});
