const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

exports.listUsers = catchAsync(async (req, res) => {
  const filter = {};
  if (['patient', 'doctor', 'admin'].includes(req.query.role)) {
    filter.role = req.query.role;
  }

  const { docs, pagination } = await paginate(User, filter, req.query, {
    sortable: ['createdAt', 'name'],
    defaultSort: '-createdAt',
  });
  const patientIds = docs.filter((u) => u.role === 'patient').map((u) => u._id);
  const profiles = patientIds.length ? await Patient.find({ user: { $in: patientIds } }).select('_id user doctors').lean() : [];
  const profileByUser = new Map(profiles.map((p) => [String(p.user), p]));
  const users = docs.map((u) => {
    const plain = u.toJSON();
    const profile = profileByUser.get(String(u._id));
    return profile ? { ...plain, patientProfileId: String(profile._id), doctors: profile.doctors.map(String) } : plain;
  });
  sendList(res, 'users', users, pagination);
});

exports.createUser = catchAsync(async (req, res) => {
  const user = await User.create(req.body);
  if (user.role === 'patient') await Patient.create({ user: user._id });
  sendResponse(res, 201, { user });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  if (req.params.id === req.user.id) {
    return next(new AppError('You cannot modify your own account here', 400));
  }

  const user = await User.findById(req.params.id);
  if (user) {
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.email !== undefined) user.email = req.body.email;
    if (req.body.role !== undefined) user.role = req.body.role;
    if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
    await user.save();
    if (user.role === 'patient') await Patient.updateOne({ user: user._id }, { $setOnInsert: { user: user._id } }, { upsert: true });
  }
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  sendResponse(res, 200, { user });
});

exports.linkDoctors = catchAsync(async (req, res, next) => {
  const ids = [...new Set(req.body.doctors)];
  if (ids.length > 0) {
    const count = await User.countDocuments({
      _id: { $in: ids },
      role: 'doctor',
      isActive: true,
    });
    if (count !== ids.length) {
      return next(new AppError('All ids must be active doctors', 400));
    }
  }

  const patient = await Patient.findByIdAndUpdate(
    req.params.id,
    { doctors: ids },
    { new: true }
  );
  if (!patient) {
    return next(new AppError('Patient not found', 404));
  }

  sendResponse(res, 200, { patient });
});

exports.listAuditLogs = catchAsync(async (req, res) => {
  const filter = {};
  for (const key of ['user', 'patient']) {
    if (typeof req.query[key] === 'string' && OBJECT_ID_RE.test(req.query[key])) {
      filter[key] = req.query[key];
    }
  }

  const range = {};
  if (typeof req.query.from === 'string' && !Number.isNaN(new Date(req.query.from).getTime())) {
    range.$gte = new Date(req.query.from);
  }
  if (typeof req.query.to === 'string' && !Number.isNaN(new Date(req.query.to).getTime())) {
    range.$lte = new Date(req.query.to);
  }
  if (Object.keys(range).length > 0) {
    filter.createdAt = range;
  }

  const { docs, pagination } = await paginate(AuditLog, filter, req.query, {
    sortable: ['createdAt'],
    defaultSort: '-createdAt',
    populate: [{ path: 'user', select: 'name role' }],
  });

  sendList(res, 'auditLogs', docs, pagination);
});


exports.getStatistics = catchAsync(async (_req, res) => {
  const [totalUsers, activeUsers, doctors, patients, completedAppointments, pendingAppointments, appointmentsToday, newUsersThisWeek] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'doctor', isActive: true }),
    User.countDocuments({ role: 'patient', isActive: true }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'scheduled' }),
    Appointment.countDocuments({ date: { $gte: new Date(new Date().setHours(0,0,0,0)), $lt: new Date(new Date().setHours(24,0,0,0)) } }),
    User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
  ]);
  sendResponse(res, 200, { statistics: { totalUsers, activeUsers, doctors, patients, completedAppointments, pendingAppointments, appointmentsToday, newUsersThisWeek } });
});
