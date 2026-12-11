const Patient = require('../models/Patient');
const User = require('../models/User');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/sendResponse');

async function resolveConversation(req, counterpartId) {
  if (!counterpartId || !/^[a-f\d]{24}$/i.test(String(counterpartId))) throw new AppError('Invalid conversation user', 400);
  const counterpart = await User.findOne({ _id: counterpartId, isActive: true, role: req.user.role === 'doctor' ? 'patient' : 'doctor' }).select('_id name role');
  if (!counterpart) throw new AppError('Conversation user not found', 404);
  let patient;
  let doctor;
  if (req.user.role === 'doctor') {
    patient = await Patient.findOne({ user: counterpart._id, doctors: req.user.id }).select('_id user doctors');
    doctor = req.user;
  } else {
    patient = await Patient.findOne({ user: req.user.id }).select('_id user doctors');
    if (!patient || !patient.doctors.some((id) => String(id) === String(counterpart._id))) throw new AppError('You are not allowed to message this doctor', 403);
    doctor = counterpart;
  }
  if (!patient) throw new AppError('Patient-doctor relationship not found', 403);
  return { patient, doctor, counterpart };
}

exports.listConversations = catchAsync(async (req, res) => {
  let pairs = [];
  if (req.user.role === 'doctor') {
    const patients = await Patient.find({ doctors: req.user.id }).populate('user', 'name email');
    pairs = patients.filter((p) => p.user?.isActive).map((p) => ({ patient: p, counterpart: p.user }));
  } else {
    const patient = await Patient.findOne({ user: req.user.id }).populate('doctors', 'name email role');
    pairs = (patient?.doctors || []).filter((doctor) => doctor.isActive).map((doctor) => ({ patient, counterpart: doctor }));
  }
  const conversations = await Promise.all(pairs.map(async ({ patient, counterpart }) => {
    const filter = { patient: patient._id, doctor: req.user.role === 'doctor' ? req.user.id : counterpart._id };
    const [lastMessage, unreadCount] = await Promise.all([
      Message.findOne(filter).sort({ createdAt: -1 }).populate('sender', 'name role'),
      Message.countDocuments({ ...filter, recipient: req.user.id, readAt: null }),
    ]);
    return { counterpart: { id: String(counterpart._id), name: counterpart.name, role: counterpart.role }, patientId: String(patient._id), lastMessage, unreadCount };
  }));
  conversations.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
  sendResponse(res, 200, { conversations });
});

exports.listMessages = catchAsync(async (req, res) => {
  const { patient, doctor } = await resolveConversation(req, req.params.counterpartId);
  await Message.updateMany({ patient: patient._id, doctor: doctor._id, recipient: req.user.id, readAt: null }, { $set: { readAt: new Date() } });
  const messages = await Message.find({ patient: patient._id, doctor: doctor._id }).sort({ createdAt: 1 }).populate('sender', 'name role');
  sendResponse(res, 200, { messages });
});

exports.sendMessage = catchAsync(async (req, res) => {
  const body = String(req.body.body || '').trim();
  if (!body || body.length > 5000) throw new AppError('Message must be between 1 and 5000 characters', 400);
  const { patient, doctor, counterpart } = await resolveConversation(req, req.params.counterpartId);
  const message = await Message.create({ patient: patient._id, doctor: doctor._id, sender: req.user.id, recipient: counterpart._id, body });
  try { await Notification.create({ recipient: counterpart._id, title: 'رسالة جديدة', body: `${req.user.name}: ${body.slice(0, 180)}`, type: 'message', data: { counterpartId: req.user.id } }); } catch (error) { console.error('Message notification could not be created:', error.message); }
  await message.populate('sender', 'name role');
  sendResponse(res, 201, { message });
});

exports.listNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 }).limit(100).lean();
  const unreadCount = notifications.filter((item) => !item.readAt).length;
  sendResponse(res, 200, { notifications, unreadCount });
});

exports.markNotificationRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user.id }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) throw new AppError('Notification not found', 404);
  sendResponse(res, 200, { notification });
});

exports.markAllNotificationsRead = catchAsync(async (req, res) => {
  const result = await Notification.updateMany({ recipient: req.user.id, readAt: null }, { $set: { readAt: new Date() } });
  sendResponse(res, 200, { modifiedCount: result.modifiedCount });
});

exports.deleteNotification = catchAsync(async (req, res) => {
  const result = await Notification.deleteOne({ _id: req.params.id, recipient: req.user.id });
  if (!result.deletedCount) throw new AppError('Notification not found', 404);
  sendResponse(res, 200, { deleted: true });
});
