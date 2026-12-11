const Patient = require('../models/Patient');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/sendResponse');

exports.profile = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id)
    .populate('user', 'name email')
    .populate('doctors', 'name email');
  sendResponse(res, 200, { patient });
});
