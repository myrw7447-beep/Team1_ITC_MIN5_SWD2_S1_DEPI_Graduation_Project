/**
 * TEMPLATE ENTITY (Person 2: copy this shape for LabResult / Medication / Appointment / Note)
 *   route  ->  validate  ->  [auth + audit + checkPatientAccess already applied by the router]  ->  controller
 *   controller: catchAsync + paginate + sendSuccess / sendList only. No try/catch, no manual res.json.
 */
const Patient = require('../models/Patient');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const paginate = require('../utils/paginate');
const escapeRegex = require('../utils/escapeRegex');
const { sendSuccess, sendList } = require('../utils/response');
const { serializePatient } = require('./serializers');

// GET /me/profile   (patient - own data; req.patient set by checkPatientAccess from the token)
exports.getMyProfile = catchAsync(async (req, res) => {
  const patient = await req.patient.populate([
    { path: 'user', select: 'name email' },
    { path: 'doctors', select: 'name email' },
  ]);
  sendSuccess(res, 200, { patient: serializePatient(patient) });
});

// GET /doctor/patients?search=&page=&limit=&sort=   (doctor - only their own patients)
exports.listMyPatients = catchAsync(async (req, res) => {
  const filter = { doctors: req.user._id };

  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    const users = await User.find({ role: 'patient', $or: [{ name: rx }, { email: rx }] }).select('_id');
    filter.user = { $in: users.map((u) => u._id) };
  }

  const { docs, pagination } = await paginate(Patient, filter, req.query, {
    allowedSort: ['createdAt', 'dateOfBirth'],
    defaultSort: '-createdAt',
    populate: { path: 'user', select: 'name email' },
  });

  sendList(res, 'patients', docs.map(serializePatient), pagination);
});

// GET /patients/:id   (doctor - req.patient already verified by checkPatientAccess)
exports.getPatientFile = catchAsync(async (req, res) => {
  const patient = await req.patient.populate([
    { path: 'user', select: 'name email' },
    { path: 'doctors', select: 'name email' },
  ]);
  sendSuccess(res, 200, { patient: serializePatient(patient) });
});
