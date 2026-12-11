const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { assistantLimiter } = require('../middleware/rateLimiters');
const { validate } = require('../middleware/validate');
const assistant = require('../controllers/assistantController');
const v = require('../validators/assistantValidators');

router.post('/chat', protect, assistantLimiter, validate(v.chat), assistant.chat);

module.exports = router;
