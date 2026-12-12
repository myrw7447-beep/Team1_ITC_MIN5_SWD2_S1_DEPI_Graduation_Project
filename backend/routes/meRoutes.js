const router = require('express').Router();
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const validate = require('../middleware/validateMiddleware');
const { fromMe } = require('../utils/patientSource');
const meController = require('../controllers/meController');
const labResultController = require('../controllers/labResultController');
const medicationController = require('../controllers/medicationController');
const appointmentController = require('../controllers/appointmentController');
const doctorController = require('../controllers/doctorController');

const profileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']).optional(),
  bloodType: z.string().trim().max(5).optional(),
}).refine((value) => Object.keys(value).length > 0, { message: 'At least one profile field is required' });

const patientAppointmentSchema = z.object({
  doctor: z.string().regex(/^[a-f\d]{24}$/i),
  date: z.coerce.date(),
  reason: z.string().trim().min(1).max(500),
});

router.get('/me/profile', protect, restrictTo('patient'), checkPatientAccess(fromMe), audit('Patient'), meController.profile);
router.patch('/me/profile', protect, restrictTo('patient'), checkPatientAccess(fromMe), validate(profileSchema), audit('Patient'), meController.updateProfile);
router.get('/me/lab-results', protect, restrictTo('patient'), checkPatientAccess(fromMe), audit('LabResult'), labResultController.list);
router.get('/me/medications', protect, restrictTo('patient'), checkPatientAccess(fromMe), audit('Medication'), medicationController.list);
router.get('/me/doctors/available-slots', protect, restrictTo('patient'), checkPatientAccess(fromMe), doctorController.getAvailableSlots);
router.get('/me/appointments', protect, restrictTo('patient'), checkPatientAccess(fromMe), audit('Appointment'), appointmentController.list);
router.post('/me/appointments', protect, restrictTo('patient'), checkPatientAccess(fromMe), validate(patientAppointmentSchema), audit('Appointment'), appointmentController.createForPatient);

module.exports = router;
