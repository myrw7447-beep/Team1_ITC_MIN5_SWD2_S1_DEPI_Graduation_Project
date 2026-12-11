const Patient = require('../models/Patient');

/**
 * Extract Patient ID from route parameter `:id`.
 */
exports.fromParams = (req) => req.params.id;

/**
 * Extract Patient ID from query parameter `?patient=`.
 */
exports.fromQuery = (req) => req.query.patient;

/**
 * Resolve the Patient ID belonging to the currently authenticated patient user.
 */
exports.fromMe = async (req) => {
  const patient = await Patient.findOne({ user: req.user.id });
  return patient && patient.id;
};

/**
 * Resolve Patient ID from a medical resource document by `:id` and cache it on `req.resource`.
 * @param {import('mongoose').Model} Model
 */
exports.fromDocument = (Model) => async (req) => {
  const doc = await Model.findById(req.params.id);
  req.resource = doc;
  return doc && String(doc.patient);
};
