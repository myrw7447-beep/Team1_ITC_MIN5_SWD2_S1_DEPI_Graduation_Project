const Appointment = require('../models/Appointment');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');
const Notification = require('../models/Notification');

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
