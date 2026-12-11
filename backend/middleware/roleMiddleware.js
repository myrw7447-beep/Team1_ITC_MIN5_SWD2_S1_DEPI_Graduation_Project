const AppError = require('../utils/AppError');

/**
 * Restrict route access to one or more user roles.
 * @param  {...string} roles
 */
exports.restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission', 403));
  }
  next();
};
