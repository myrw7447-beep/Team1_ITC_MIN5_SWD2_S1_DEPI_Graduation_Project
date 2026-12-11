const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * Enforce patient record ownership:
 * - patient: only their own Patient document
 * - doctor: only patients whose `doctors` list includes this doctor's User ID
 * - admin: explicitly denied (403) from medical content
 * @param {(req: import('express').Request) => (string | null | undefined | Promise<string | null | undefined>)} getPatientId
 */
module.exports = (getPatientId) =>
  catchAsync(async (req, res, next) => {
    const patientId = await getPatientId(req);
    if (!patientId) {
      return next(new AppError('Patient not found', 404));
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return next(new AppError('Patient not found', 404));
    }

    const { role, id } = req.user;
    const allowed =
      (role === 'patient' && String(patient.user) === id) ||
      (role === 'doctor' && patient.doctors.some((d) => String(d) === id));

    if (!allowed) {
      return next(new AppError('You do not have access to this patient', 403));
    }

    req.patient = patient;
    next();
  });
