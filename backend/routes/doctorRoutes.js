const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const audit = require('../middleware/auditMiddleware');
const doctorController = require('../controllers/doctorController');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const { fromParams } = require('../utils/patientSource');
const { z } = require('zod');
const profileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(30).optional(),
  specialty: z.string().trim().max(120).optional(),
  experience: z.coerce.number().min(0).max(80).optional(),
  address: z.string().trim().max(300).optional(),
  bio: z.string().trim().max(2000).optional(),
}).refine((value) => Object.keys(value).length > 0, { message: 'At least one profile field is required' });

router.get('/doctor/profile', protect, restrictTo('doctor'), doctorController.getProfile);
router.patch('/doctor/profile', protect, restrictTo('doctor'), validate(profileSchema), doctorController.updateProfile);
router.get('/patients/:id/visits', protect, restrictTo('doctor'), checkPatientAccess(fromParams), audit('Appointment'), doctorController.listPatientVisits);

// Records across all of the logged-in doctor's patients (no :id, so scoped by the doctor's patient list).
router.get(
  '/doctor/notes',
  protect,
  restrictTo('doctor'),
  audit('Note'),
  doctorController.listNotes
);

router.get(
  '/doctor/medications',
  protect,
  restrictTo('doctor'),
  audit('Medication'),
  doctorController.listMedications
);

router.get(
  '/doctor/lab-results',
  protect,
  restrictTo('doctor'),
  audit('LabResult'),
  doctorController.listLabResults
);

module.exports = router;
