/**
 * Wrap an async Express route handler so rejections forward to Express error middleware.
 * @param {Function} fn
 * @returns {Function}
 */
module.exports = (fn) => (req, res, next) => fn(req, res, next).catch(next);
