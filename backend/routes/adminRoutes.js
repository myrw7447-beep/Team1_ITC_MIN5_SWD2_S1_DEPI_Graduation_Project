const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const adminController = require('../controllers/adminController');
const {
  createUserSchema,
  updateUserSchema,
  linkDoctorsSchema,
} = require('../validators/adminSchemas');

router.use('/admin', protect, restrictTo('admin'));

router
  .route('/admin/users')
  .get(adminController.listUsers)
  .post(validate(createUserSchema), adminController.createUser);

router.patch(
  '/admin/users/:id',
  validate(updateUserSchema),
  adminController.updateUser
);

router.patch(
  '/admin/patients/:id/doctors',
  validate(linkDoctorsSchema),
  adminController.linkDoctors
);

router.get('/admin/audit-logs', adminController.listAuditLogs);
router.get('/admin/statistics', adminController.getStatistics);

module.exports = router;
