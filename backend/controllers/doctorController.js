const Patient = require('../models/Patient');
const Note = require('../models/Note');
const Medication = require('../models/Medication');
const LabResult = require('../models/LabResult');
const catchAsync = require('../utils/catchAsync');
const { sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const { sendResponse } = require('../utils/sendResponse');

// Patient reference populated with just the patient's name.
const patientRef = {
  path: 'patient',
  select: 'user',
  populate: { path: 'user', select: 'name' },
};

const doctorRef = { path: 'doctor', select: 'name' };

const myPatientIds = async (doctorId) =>
  (await Patient.find({ doctors: doctorId }).select('_id')).map((p) => p._id);

/**
 * Build a list handler for records across ALL of the doctor's patients.
 */
const listAcross = (Model, key, options) =>
  catchAsync(async (req, res) => {
    const ids = await myPatientIds(req.user.id);
    const { docs, pagination } = await paginate(
      Model,
      { patient: { $in: ids } },
      req.query,
      options
    );
    sendList(res, key, docs, pagination);
  });

exports.listNotes = listAcross(Note, 'notes', {
  sortable: ['date', 'createdAt'],
  defaultSort: '-date',
  populate: [patientRef, doctorRef],
});

exports.listMedications = listAcross(Medication, 'medications', {
  sortable: ['startDate', 'name'],
  defaultSort: '-startDate',
  populate: [patientRef, doctorRef],
});

exports.listLabResults = listAcross(LabResult, 'labResults', {
  sortable: ['date', 'testName'],
  defaultSort: '-date',
  populate: [patientRef, { path: 'orderedBy', select: 'name' }],
});


/** Return and update the authenticated doctor's professional profile. */
exports.getProfile = catchAsync(async (req, res) => {
  const doctor = await User.findById(req.user.id).select('name email phone specialty experience address bio role isActive');
  sendResponse(res, 200, { user: doctor });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const allowed = ['name', 'email', 'phone', 'specialty', 'experience', 'address', 'bio'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.email) updates.email = updates.email.toLowerCase().trim();
  if (updates.experience !== undefined) updates.experience = Number(updates.experience);
  const doctor = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true }).select('name email phone specialty experience address bio role isActive');
  sendResponse(res, 200, { user: doctor });
});

/** Visit history is derived from completed appointments and the doctor's clinical notes. */
exports.listPatientVisits = catchAsync(async (req, res) => {
  const [appointments, notes] = await Promise.all([
    Appointment.find({ patient: req.patient.id, doctor: req.user.id, status: 'completed' }).sort({ date: -1 }).lean(),
    Note.find({ patient: req.patient.id, doctor: req.user.id }).sort({ date: -1 }).lean(),
  ]);
  const notesByDay = new Map();
  for (const note of notes) {
    const day = new Date(note.date).toISOString().slice(0, 10);
    notesByDay.set(day, [...(notesByDay.get(day) || []), note]);
  }
  const visits = appointments.map((appointment) => {
    const day = new Date(appointment.date).toISOString().slice(0, 10);
    const dayNotes = notesByDay.get(day) || [];
    return {
      id: String(appointment._id),
      date: appointment.date,
      reason: appointment.reason,
      doctor: req.user.name,
      notes: dayNotes.map((note) => [note.title, note.text].filter(Boolean).join(': ')).join('\n') || '',
      status: appointment.status,
    };
  });
  sendResponse(res, 200, { visits, lastVisit: visits[0]?.date || null });
});
