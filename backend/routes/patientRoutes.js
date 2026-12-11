const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const { fromParams } = require('../utils/patientSource');
const patientController = require('../controllers/patientController');

router.get(
  '/doctor/patients',
  protect,
  restrictTo('doctor'),
  patientController.listMine
);

router.get(
  '/patients/:id',
  protect,
  restrictTo('doctor'),
  checkPatientAccess(fromParams),
  audit('Patient'),
  patientController.getOne
);

module.exports = router;
