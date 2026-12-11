/**
 * /api/v1/me/*   - PATIENT only, own data only.
 *
 * Person 2: add your routes at the bottom, e.g.
 *     router.get('/lab-results', validate(...), labResultController.listMine);
 * You do NOT need to add auth / audit / ownership - the three lines below already run for every route here.
 * Inside a controller use  req.patient._id  (set by checkPatientAccess from the token).
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { auditPatientRecord } = require('../middleware/audit');
const { checkPatientAccess } = require('../middleware/checkPatientAccess');
const patient = require('../controllers/patientController');

router.use(protect, restrictTo('patient'), auditPatientRecord, checkPatientAccess);

router.get('/profile', patient.getMyProfile);

// ---- Person 2: /lab-results, /medications, /appointments go here ----

module.exports = router;
