/** /api/v1/doctor/*  - DOCTOR only. (A doctor's own patient list; patient data lives under /patients/:id) */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const patient = require('../controllers/patientController');
const v = require('../validators/patientValidators');

router.use(protect, restrictTo('doctor'));
router.get('/patients', validate(v.listMyPatients), patient.listMyPatients);

module.exports = router;
