const Note = require('../models/Note');
const catchAsync = require('../utils/catchAsync');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

exports.list = catchAsync(async (req, res) => {
  const { docs, pagination } = await paginate(
    Note,
    { patient: req.patient.id },
    req.query,
    { sortable: ['createdAt', 'date'], defaultSort: '-date' }
  );
  sendList(res, 'notes', docs, pagination);
});

exports.create = catchAsync(async (req, res) => {
  const note = await Note.create({
    patient: req.patient.id,
    doctor: req.user.id,
    title: req.body.title,
    text: req.body.text,
    date: req.body.date,
  });
  req.resource = note;
  sendResponse(res, 201, { note });
});

exports.update = catchAsync(async (req, res) => {
  req.resource.set(req.body);
  await req.resource.save();
  sendResponse(res, 200, { note: req.resource });
});

exports.remove = catchAsync(async (req, res) => {
  await req.resource.deleteOne();
  sendResponse(res, 200, null);
});
