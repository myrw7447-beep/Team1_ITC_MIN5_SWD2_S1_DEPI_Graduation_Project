const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const AppError = require('../utils/AppError');
const { fromParams, fromQuery } = require('../utils/patientSource');
const fhirController = require('../controllers/fhirController');

const requirePatientQuery = (req, res, next) => {
  if (!req.query.patient || typeof req.query.patient !== 'string') {
    return next(new AppError('patient query parameter is required', 400));
  }
  return next();
};

router.get(
  '/fhir/Patient/:id',
  protect,
  restrictTo('patient', 'doctor'),
  checkPatientAccess(fromParams),
  audit('FHIR Patient'),
  fhirController.patient
);

router.get(
  '/fhir/Observation',
  protect,
  restrictTo('patient', 'doctor'),
  requirePatientQuery,
  checkPatientAccess(fromQuery),
  audit('FHIR Observation'),
  fhirController.observations
);

router.get(
  '/fhir/MedicationRequest',
  protect,
  restrictTo('patient', 'doctor'),
  requirePatientQuery,
  checkPatientAccess(fromQuery),
  audit('FHIR MedicationRequest'),
  fhirController.medicationRequests
);

module.exports = router;
