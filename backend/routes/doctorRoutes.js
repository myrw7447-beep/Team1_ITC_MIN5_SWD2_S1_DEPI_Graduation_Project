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
  appointmentDuration: z.coerce.number().int().min(10).max(120).optional(),
  clinicTimeZone: z.string().trim().min(1).max(100).optional(),
  weeklyAvailability: z.array(z.object({
    dayOfWeek: z.number().int().min(0).max(6),
    periods: z.array(z.object({
      name: z.enum(['morning', 'afternoon', 'evening']),
      start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    })).max(4),
  })).max(7).optional(),
}).superRefine((value, ctx) => {
  for (const day of value.weeklyAvailability || []) {
    const ranges = day.periods.map((period) => {
      const toMinutes = (time) => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
      const start = toMinutes(period.start); const end = toMinutes(period.end);
      if (end <= start) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Period end must be after start' });
      return { start, end };
    }).sort((a, b) => a.start - b.start);
    for (let i = 1; i < ranges.length; i++) if (ranges[i].start < ranges[i - 1].end) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Clinic periods cannot overlap' });
  }
  const days = (value.weeklyAvailability || []).map((day) => day.dayOfWeek);
  if (new Set(days).size !== days.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Each weekday can only be configured once' });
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
