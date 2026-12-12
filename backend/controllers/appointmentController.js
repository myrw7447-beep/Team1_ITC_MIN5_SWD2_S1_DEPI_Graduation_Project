const Appointment = require('../models/Appointment');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');
const Notification = require('../models/Notification');
const { clinicDateParts, DEFAULT_CLINIC_TIME_ZONE } = require('../utils/timezone');

exports.list = catchAsync(async (req, res, next) => {
  const filter = { patient: req.patient.id };
  if (req.query.status !== undefined) {
    if (!['scheduled', 'completed', 'cancelled'].includes(req.query.status)) {
      return next(new AppError('Invalid status', 400));
    }
    filter.status = req.query.status;
  }

  const { docs, pagination } = await paginate(Appointment, filter, req.query, {
    sortable: ['date'],
    defaultSort: '-date',
    populate: { path: 'doctor', select: 'name' },
  });
  sendList(res, 'appointments', docs, pagination);
});



exports.createForPatient = catchAsync(async (req, res, next) => {
  const Patient = require('../models/Patient');
  const User = require('../models/User');
  const patient = req.patient;
  const doctor = await User.findOne({ _id: req.body.doctor, role: 'doctor', isActive: true });
  if (!doctor) return next(new AppError('Selected doctor is unavailable', 404));
  if (!patient.doctors.some((id) => String(id) === String(doctor._id))) {
    return next(new AppError('You can only book with a doctor assigned to your medical record', 403));
  }
  const requestedDate = new Date(req.body.date);
  if (Number.isNaN(requestedDate.getTime()) || requestedDate.getTime() <= Date.now()) return next(new AppError('Please choose a future available slot', 400));
  const timeZone = doctor.clinicTimeZone || DEFAULT_CLINIC_TIME_ZONE;
  const local = clinicDateParts(requestedDate, timeZone);
  const localDate = `${local.year}-${String(local.month).padStart(2, '0')}-${String(local.day).padStart(2, '0')}`;
  const weekday = new Date(Date.UTC(local.year, local.month - 1, local.day)).getUTCDay();
  const doctorSchedule = (doctor.weeklyAvailability || []).find((item) => item.dayOfWeek === weekday);
  const minuteOfDay = local.hour * 60 + local.minute;
  const duration = doctor.appointmentDuration || 30;
  const validSlot = (doctorSchedule?.periods || []).some((period) => {
    const [sh, sm] = period.start.split(':').map(Number);
    const [eh, em] = period.end.split(':').map(Number);
    const from = sh * 60 + sm;
    const to = eh * 60 + em;
    return minuteOfDay >= from && minuteOfDay + duration <= to && (minuteOfDay - from) % duration === 0 && local.second === 0 && requestedDate.getUTCMilliseconds() === 0;
  });
  if (!validSlot) return next(new AppError('Selected time is outside the doctor available slots', 400));
  const conflict = await Appointment.findOne({ doctor: doctor._id, date: requestedDate, status: 'scheduled' });
  if (conflict) return next(new AppError('This slot has already been booked. Please choose another slot', 409));
  let appointment;
  try {
    appointment = await Appointment.create({ patient: patient._id, doctor: doctor._id, date: requestedDate, reason: req.body.reason, status: 'scheduled' });
  } catch (error) {
    if (error.code === 11000) return next(new AppError('This slot has already been booked. Please choose another slot', 409));
    throw error;
  }
  try {
    await Notification.create({
      recipient: doctor._id,
      title: 'طلب موعد جديد',
      body: `طلب المريض ${req.user.name} موعدًا بتاريخ ${new Date(appointment.date).toLocaleString('ar-EG')}.`,
      type: 'appointment',
      data: { appointmentId: String(appointment._id) },
    });
  } catch (error) {
    console.error('Appointment notification could not be created:', error.message);
  }
  sendResponse(res, 201, { appointment });
});

exports.listForDoctor = catchAsync(async (req, res) => {
  const Patient = require('../models/Patient');
  const patientIds = (await Patient.find({ doctors: req.user.id }).select('_id')).map((p) => p._id);
  const filter = { doctor: req.user.id, patient: { $in: patientIds } };
  if (req.query.status !== undefined) {
    if (!['scheduled', 'completed', 'cancelled'].includes(req.query.status)) {
      throw new AppError('Invalid status', 400);
    }
    filter.status = req.query.status;
  }
  const { docs, pagination } = await paginate(Appointment, filter, req.query, {
    sortable: ['date'],
    defaultSort: 'date',
    populate: { path: 'patient', select: 'user', populate: { path: 'user', select: 'name email' } },
  });
  sendList(res, 'appointments', docs, pagination);
});

exports.create = catchAsync(async (req, res) => {
  const appointment = await Appointment.create({
    ...req.body,
    patient: req.patient.id,
    doctor: req.user.id,
  });
  req.resource = appointment;
  const Patient = require('../models/Patient');
  const patient = await Patient.findById(req.patient.id).select('user');
  if (patient?.user) { try { await Notification.create({ recipient: patient.user, title: 'تم إنشاء موعد جديد', body: `قام الطبيب ${req.user.name} بإنشاء موعد بتاريخ ${new Date(appointment.date).toLocaleString('ar-EG')}.`, type: 'appointment', data: { appointmentId: String(appointment._id) } }); } catch (error) { console.error('Appointment notification could not be created:', error.message); } }
  sendResponse(res, 201, { appointment });
});

exports.update = catchAsync(async (req, res) => {
  const previousStatus = req.resource.status;
  req.resource.set(req.body);
  await req.resource.save();
  if (req.body.status && req.body.status !== previousStatus) {
    const Patient = require('../models/Patient');
    const patient = await Patient.findById(req.resource.patient).select('user');
    if (patient?.user) { try { await Notification.create({ recipient: patient.user, title: 'تحديث حالة الموعد', body: `تم تحديث حالة موعدك إلى: ${req.resource.status}.`, type: 'appointment', data: { appointmentId: String(req.resource._id) } }); } catch (error) { console.error('Appointment notification could not be created:', error.message); } }
  }
  sendResponse(res, 200, { appointment: req.resource });
});
