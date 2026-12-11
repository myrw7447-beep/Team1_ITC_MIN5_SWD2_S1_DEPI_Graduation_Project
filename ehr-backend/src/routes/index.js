const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/assistant', require('./assistantRoutes'));
router.use('/admin', require('./adminRoutes'));
router.use('/me', require('./meRoutes'));
router.use('/doctor', require('./doctorRoutes'));
router.use('/patients', require('./patientRoutes'));

// Person 5:  router.use('/fhir', require('./fhirRoutes'));
//   (use protect + restrictTo('patient','doctor') + audit('Patient',{patientParam:'id'}) + checkPatientAccess)

module.exports = router;
