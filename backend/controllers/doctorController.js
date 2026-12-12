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
const { clinicTimeToUtc, clinicDateParts, DEFAULT_CLINIC_TIME_ZONE } = require('../utils/timezone');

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
  const doctor = await User.findById(req.user.id).select('name email phone specialty experience address bio weeklyAvailability appointmentDuration clinicTimeZone role isActive');
  sendResponse(res, 200, { user: doctor });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const allowed = ['name', 'email', 'phone', 'specialty', 'experience', 'address', 'bio', 'weeklyAvailability', 'appointmentDuration', 'clinicTimeZone'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.email) updates.email = updates.email.toLowerCase().trim();
  if (updates.experience !== undefined) updates.experience = Number(updates.experience);
  if (updates.appointmentDuration !== undefined) updates.appointmentDuration = Number(updates.appointmentDuration);
  const doctor = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true }).select('name email phone specialty experience address bio weeklyAvailability appointmentDuration clinicTimeZone role isActive');
  sendResponse(res, 200, { user: doctor });
});



/** Return only unbooked slots inside the doctor's configured working periods. */
exports.getAvailableSlots = catchAsync(async (req, res, next) => {
  const { doctor: doctorId, date } = req.query;
  if (!doctorId || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return next(new AppError('Doctor and date are required', 400));
  const doctor = await User.findOne({ _id: doctorId, role: 'doctor', isActive: true }).select('weeklyAvailability appointmentDuration clinicTimeZone');
  if (!doctor) return next(new AppError('Doctor is unavailable', 404));
  const Patient = require('../models/Patient');
  const patient = await Patient.findById(req.patient.id).select('doctors');
  if (!patient || !patient.doctors.some((id) => String(id) === String(doctor._id))) return next(new AppError('Doctor is not assigned to this patient', 403));
  const timeZone = doctor.clinicTimeZone || DEFAULT_CLINIC_TIME_ZONE;
  const [year, month, day] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const dayConfig = (doctor.weeklyAvailability || []).find((item) => item.dayOfWeek === weekday);
  if (!dayConfig) return sendResponse(res, 200, { date, periods: [] });
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
  const nextDateString = `${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth() + 1).padStart(2, '0')}-${String(nextDate.getUTCDate()).padStart(2, '0')}`;
  const startOfDay = clinicTimeToUtc(date, '00:00', timeZone);
  const endOfDay = clinicTimeToUtc(nextDateString, '00:00', timeZone);
  const booked = await Appointment.find({ doctor: doctor._id, date: { $gte: startOfDay, $lt: endOfDay }, status: 'scheduled' }).select('date').lean();
  const bookedTimes = new Set(booked.map((item) => new Date(item.date).getTime()));
  const duration = doctor.appointmentDuration || 30;
  const now = Date.now();
  const periods = (dayConfig.periods || []).map((period) => {
    const [sh, sm] = period.start.split(':').map(Number);
    const [eh, em] = period.end.split(':').map(Number);
    const from = sh * 60 + sm;
    const to = eh * 60 + em;
    const slots = [];
    for (let minute = from; minute + duration <= to; minute += duration) {
      const clock = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
      const slot = clinicTimeToUtc(date, clock, timeZone);
      if (slot.getTime() > now && !bookedTimes.has(slot.getTime())) slots.push(slot.toISOString());
    }
    return { name: period.name, slots };
  }).filter((period) => period.slots.length);
  sendResponse(res, 200, { date, periods, appointmentDuration: duration, timeZone });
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
