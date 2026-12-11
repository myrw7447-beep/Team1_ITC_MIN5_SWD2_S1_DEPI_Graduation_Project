class AppError extends Error {
  /**
   * Operational application error formatted as jSend `fail` by errorMiddleware.
   * @param {string} message
   * @param {number} statusCode
   */
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

module.exports = AppError;
