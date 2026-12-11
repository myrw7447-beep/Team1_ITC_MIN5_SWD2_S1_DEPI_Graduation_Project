const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { assistantLimiter } = require('../middleware/rateLimitMiddleware');
const validate = require('../middleware/validateMiddleware');
const assistant = require('../controllers/assistantController');
const { assistantChatSchema } = require('../validators/assistantSchemas');

router.post('/assistant/chat', protect, assistantLimiter, validate(assistantChatSchema), assistant.chat);

module.exports = router;
