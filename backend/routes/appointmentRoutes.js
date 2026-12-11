const router = require('express').Router();
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const { fromParams, fromDocument } = require('../utils/patientSource');
const appointmentController = require('../controllers/appointmentController');
const { createApptSchema, updateApptSchema } = require('../validators/appointmentSchemas');

router.get(
  '/doctor/appointments',
  protect,
  restrictTo('doctor'),
  audit('Appointment'),
  appointmentController.listForDoctor
);

router.post(
  '/patients/:id/appointments',
  protect,
  restrictTo('doctor'),
  validate(createApptSchema),
  checkPatientAccess(fromParams),
  audit('Appointment'),
  appointmentController.create
);

router.patch(
  '/appointments/:id',
  protect,
  restrictTo('doctor'),
  validate(updateApptSchema),
  checkPatientAccess(fromDocument(Appointment)),
  audit('Appointment'),
  appointmentController.update
);

module.exports = router;
