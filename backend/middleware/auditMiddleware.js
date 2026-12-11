const AuditLog = require('../models/AuditLog');

const ACTIONS = {
  GET: 'READ',
  POST: 'CREATE',
  PATCH: 'UPDATE',
  PUT: 'UPDATE',
  DELETE: 'DELETE',
};

/**
 * Automatically record an AuditLog entry after a successful (< 400) medical record request.
 * Failures in audit logging are reported to stderr and do not fail the response.
 * @param {string} resource
 */
module.exports = (resource) => (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 400 || !req.user) return;

    AuditLog.create({
      user: req.user.id,
      action: ACTIONS[req.method],
      resource,
      resourceId: req.resource ? req.resource.id : req.params.id,
      patient: req.patient && req.patient.id,
      ip: req.ip,
    }).catch((err) => {
      if (process.env.NODE_ENV !== 'test') {
        console.error('audit failed', err.message);
      }
    });
  });

  next();
};
