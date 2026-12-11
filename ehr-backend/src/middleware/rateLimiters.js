const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');

const handler = (message) => (req, res) =>
  res.status(429).json({ status: 'fail', data: { message } });

const skip = () => env.isTest;

// whole API
exports.globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  handler: handler('Too many requests, please try again later'),
});

// brute-force protection for login / register
exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  handler: handler('Too many attempts, please try again in 15 minutes'),
});

// Protect the shared Gemini free-tier quota from rapid repeated requests.
exports.assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  handler: handler('Too many assistant requests. Please try again later.'),
});
