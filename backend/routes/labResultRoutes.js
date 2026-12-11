const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const LabResult = require('../models/LabResult');
const { fromParams, fromDocument } = require('../utils/patientSource');
const labResultController = require('../controllers/labResultController');
const { createLabSchema, updateLabSchema } = require('../validators/labSchemas');

router
  .route('/patients/:id/lab-results')
  .get(
    protect,
    restrictTo('doctor'),
    checkPatientAccess(fromParams),
    audit('LabResult'),
    labResultController.list
  )
  .post(
    protect,
    restrictTo('doctor'),
    validate(createLabSchema),
    checkPatientAccess(fromParams),
    audit('LabResult'),
    labResultController.create
  );

router.patch(
  '/lab-results/:id',
  protect,
  restrictTo('doctor'),
  validate(updateLabSchema),
  checkPatientAccess(fromDocument(LabResult)),
  audit('LabResult'),
  labResultController.update
);

router.delete(
  '/lab-results/:id',
  protect,
  restrictTo('doctor'),
  checkPatientAccess(fromDocument(LabResult)),
  audit('LabResult'),
  labResultController.remove
);

module.exports = router;
