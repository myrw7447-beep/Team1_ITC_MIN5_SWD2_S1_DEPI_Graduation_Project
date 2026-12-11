const router = require('express').Router();
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const controller = require('../controllers/communicationController');

const requirePatientOrDoctor = [protect, restrictTo('doctor', 'patient')];

router.get('/messages/conversations', requirePatientOrDoctor, controller.listConversations);
router.get('/messages/conversations/:counterpartId', requirePatientOrDoctor, controller.listMessages);
router.post(
  '/messages/conversations/:counterpartId',
  requirePatientOrDoctor,
  validate(z.object({ body: z.string().trim().min(1).max(5000) })),
  controller.sendMessage
);
router.get('/notifications', requirePatientOrDoctor, controller.listNotifications);
router.patch('/notifications/read-all', requirePatientOrDoctor, controller.markAllNotificationsRead);
router.patch('/notifications/:id/read', requirePatientOrDoctor, controller.markNotificationRead);
router.delete('/notifications/:id', requirePatientOrDoctor, controller.deleteNotification);
module.exports = router;
