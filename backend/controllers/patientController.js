const Patient = require('../models/Patient');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.listMine = catchAsync(async (req, res) => {
  const filter = { doctors: req.user.id };

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const users = await User.find({
      role: 'patient',
      name: new RegExp(escapeRegex(req.query.search.trim()), 'i'),
    }).select('_id');
    filter.user = { $in: users.map((u) => u._id) };
  }

  const { docs, pagination } = await paginate(Patient, filter, req.query, {
    sortable: ['_id'],
    defaultSort: '-_id',
    populate: { path: 'user', select: 'name email isActive' },
  });

  sendList(res, 'patients', docs, pagination);
});

exports.getOne = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id)
    .populate('user', 'name email isActive')
    .populate('doctors', 'name email');
  sendResponse(res, 200, { patient });
});
