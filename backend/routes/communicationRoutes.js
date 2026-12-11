const router = require('express').Router();
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const controller = require('../controllers/communicationController');

router.use(protect, restrictTo('doctor', 'patient'));
router.get('/messages/conversations', controller.listConversations);
router.get('/messages/conversations/:counterpartId', controller.listMessages);
router.post('/messages/conversations/:counterpartId', validate(z.object({ body: z.string().trim().min(1).max(5000) })), controller.sendMessage);
router.get('/notifications', controller.listNotifications);
router.patch('/notifications/read-all', controller.markAllNotificationsRead);
router.patch('/notifications/:id/read', controller.markNotificationRead);
router.delete('/notifications/:id', controller.deleteNotification);
module.exports = router;
