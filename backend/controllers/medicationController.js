const Medication = require('../models/Medication');
const catchAsync = require('../utils/catchAsync');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

exports.list = catchAsync(async (req, res) => {
  const filter = { patient: req.patient.id };
  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }

  const { docs, pagination } = await paginate(Medication, filter, req.query, {
    sortable: ['startDate', 'name'],
    defaultSort: '-startDate',
    populate: { path: 'doctor', select: 'name' },
  });
  sendList(res, 'medications', docs, pagination);
});

exports.create = catchAsync(async (req, res) => {
  const medication = await Medication.create({
    ...req.body,
    patient: req.patient.id,
    doctor: req.user.id,
  });
  req.resource = medication;
  sendResponse(res, 201, { medication });
});

exports.update = catchAsync(async (req, res) => {
  req.resource.set(req.body);
  await req.resource.save();
  sendResponse(res, 200, { medication: req.resource });
});

exports.remove = catchAsync(async (req, res) => {
  await req.resource.deleteOne();
  sendResponse(res, 200, null);
});
