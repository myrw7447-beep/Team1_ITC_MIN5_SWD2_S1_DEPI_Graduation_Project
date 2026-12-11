const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const { fromMe } = require('../utils/patientSource');
const meController = require('../controllers/meController');
const labResultController = require('../controllers/labResultController');
const medicationController = require('../controllers/medicationController');
const appointmentController = require('../controllers/appointmentController');

router.get(
  '/me/profile',
  protect,
  restrictTo('patient'),
  checkPatientAccess(fromMe),
  audit('Patient'),
  meController.profile
);

router.get(
  '/me/lab-results',
  protect,
  restrictTo('patient'),
  checkPatientAccess(fromMe),
  audit('LabResult'),
  labResultController.list
);

router.get(
  '/me/medications',
  protect,
  restrictTo('patient'),
  checkPatientAccess(fromMe),
  audit('Medication'),
  medicationController.list
);

router.get(
  '/me/appointments',
  protect,
  restrictTo('patient'),
  checkPatientAccess(fromMe),
  audit('Appointment'),
  appointmentController.list
);

module.exports = router;
