const { rateLimit } = require('express-rate-limit');

const skipInTests = () => process.env.NODE_ENV === 'test';

exports.assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  handler: (_req, res) =>
    res.status(429).json({
      status: 'fail',
      data: { message: 'Too many assistant requests. Please try again later.' },
    }),
});
