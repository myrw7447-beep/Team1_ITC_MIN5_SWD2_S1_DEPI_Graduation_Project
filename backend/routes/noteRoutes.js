const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const Note = require('../models/Note');
const { fromParams, fromDocument } = require('../utils/patientSource');
const noteController = require('../controllers/noteController');
const { createNoteSchema, updateNoteSchema } = require('../validators/noteSchemas');

router
  .route('/patients/:id/notes')
  .get(
    protect,
    restrictTo('doctor'),
    checkPatientAccess(fromParams),
    audit('Note'),
    noteController.list
  )
  .post(
    protect,
    restrictTo('doctor'),
    validate(createNoteSchema),
    checkPatientAccess(fromParams),
    audit('Note'),
    noteController.create
  );

router.patch(
  '/notes/:id',
  protect,
  restrictTo('doctor'),
  validate(updateNoteSchema),
  checkPatientAccess(fromDocument(Note)),
  audit('Note'),
  noteController.update
);

router.delete(
  '/notes/:id',
  protect,
  restrictTo('doctor'),
  checkPatientAccess(fromDocument(Note)),
  audit('Note'),
  noteController.remove
);

module.exports = router;
