const router = require('express').Router();
const Medication = require('../models/Medication');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const { fromParams, fromDocument } = require('../utils/patientSource');
const medicationController = require('../controllers/medicationController');
const { createMedSchema, updateMedSchema } = require('../validators/medicationSchemas');

router
  .route('/patients/:id/medications')
  .get(
    protect,
    restrictTo('doctor'),
    checkPatientAccess(fromParams),
    audit('Medication'),
    medicationController.list
  )
  .post(
    protect,
    restrictTo('doctor'),
    validate(createMedSchema),
    checkPatientAccess(fromParams),
    audit('Medication'),
    medicationController.create
  );

router.patch(
  '/medications/:id',
  protect,
  restrictTo('doctor'),
  validate(updateMedSchema),
  checkPatientAccess(fromDocument(Medication)),
  audit('Medication'),
  medicationController.update
);

router.delete(
  '/medications/:id',
  protect,
  restrictTo('doctor'),
  checkPatientAccess(fromDocument(Medication)),
  audit('Medication'),
  medicationController.remove
);

module.exports = router;
