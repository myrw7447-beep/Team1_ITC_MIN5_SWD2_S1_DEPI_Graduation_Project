const AppError = require('../utils/AppError');

/**
 * Global Express error-handling middleware returning unified jSend responses.
 */
module.exports = (err, req, res, next) => {
  let e = err;

  if (e.name === 'CastError') e = new AppError('Invalid id', 400);
  if (e.code === 11000) e = new AppError('Duplicate value', 400);
  if (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError') {
    e = new AppError('Invalid or expired token', 401);
  }
  if (e.type === 'entity.parse.failed') {
    e = new AppError('Invalid JSON payload', 400);
  }

  if (e.isOperational) {
    return res.status(e.statusCode).json({
      status: 'fail',
      data: { message: e.message },
    });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong',
  });
};
