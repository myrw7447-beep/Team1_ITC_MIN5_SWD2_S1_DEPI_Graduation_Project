const LabResult = require('../models/LabResult');
const calcLabStatus = require('../utils/calcLabStatus');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');
const Notification = require('../models/Notification');
const Patient = require('../models/Patient');

const hasNumbers = (d) =>
  [d.value, d.referenceMin, d.referenceMax].every((v) => typeof v === 'number');

/**
 * Decide a lab result's status:
 * - pending results stay 'pending'
 * - value + reference range => computed by the server
 * - otherwise the doctor's manual status is used
 */
const resolveStatus = (d) => {
  if (d.state === 'pending') return 'pending';
  if (hasNumbers(d)) return calcLabStatus(d.value, d.referenceMin, d.referenceMax);
  return d.status === 'pending' ? undefined : d.status;
};

const STATUS_ERROR = 'Provide value with reference range, or a status';

exports.list = catchAsync(async (req, res, next) => {
  const filter = { patient: req.patient.id };
  if (req.query.status !== undefined) {
    if (!['normal', 'high', 'low', 'pending'].includes(req.query.status)) {
      return next(new AppError('Invalid status', 400));
    }
    filter.status = req.query.status;
  }

  const { docs, pagination } = await paginate(LabResult, filter, req.query, {
    sortable: ['date', 'testName'],
    defaultSort: '-date',
  });
  sendList(res, 'labResults', docs, pagination);
});

exports.create = catchAsync(async (req, res, next) => {
  const { testName, value, unit, referenceMin, referenceMax, valueText, date } = req.body;
  const state = req.body.state || 'completed';

  const status = resolveStatus({ ...req.body, state });
  if (!status) return next(new AppError(STATUS_ERROR, 400));

  const labResult = await LabResult.create({
    patient: req.patient.id,
    testName,
    value,
    unit,
    referenceMin,
    referenceMax,
    valueText,
    state,
    date,
    status,
    orderedBy: req.user.id,
  });
  req.resource = labResult;
  const patient = await Patient.findById(req.patient.id).select('user');
  if (patient?.user) { try { await Notification.create({ recipient: patient.user, title: 'نتيجة تحليل جديدة', body: `تمت إضافة نتيجة تحليل: ${labResult.testName}.`, type: 'lab', data: { labResultId: String(labResult._id) } }); } catch (error) { console.error('Lab notification could not be created:', error.message); } }
  sendResponse(res, 201, { labResult });
});

exports.update = catchAsync(async (req, res, next) => {
  const { status: manualStatus, ...changes } = req.body;
  req.resource.set(changes);

  const status = resolveStatus({
    ...req.resource.toObject(),
    status: manualStatus !== undefined ? manualStatus : req.resource.status,
  });
  if (!status) return next(new AppError(STATUS_ERROR, 400));

  req.resource.status = status;
  await req.resource.save();
  sendResponse(res, 200, { labResult: req.resource });
});

exports.remove = catchAsync(async (req, res) => {
  await req.resource.deleteOne();
  sendResponse(res, 200, null);
});
