# المهمة 05 — قالب الكيان الأول: الـ Notes

## الهدف
تبني كيان كامل واحد (route → validate → protect → restrictTo → checkPatientAccess → audit → controller) وتستخدمه كقالب للباقي. الـ Notes أبسط كيان.

## المتطلبات
المهمة 04 خلصت.

## التفاصيل وطريقة التنفيذ

### 1) الـ helper المشترك للـ pagination
```js
// utils/paginate.js
exports.paginate = async (Model, filter, qs, { sortable = [], defaultSort = '-createdAt', populate } = {}) => {
  const page = Math.max(parseInt(qs.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(qs.limit) || 10, 1), 100);
  let sort = defaultSort;
  if (typeof qs.sort === 'string' && sortable.includes(qs.sort.replace(/^-/, ''))) sort = qs.sort;

  let q = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  if (populate) q = q.populate(populate);
  const [docs, total] = await Promise.all([q, Model.countDocuments(filter)]);
  return { docs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};
```
- الـ sort بيتفلتر بقائمة بيضا.
- الـ filter بتبنيه أنت من حقول معروفة، وما تمررش `req.query` كاملة للـ `find` (حماية من NoSQL injection).

### 2) الـ model والـ schema
```js
// models/Note.js
const mongoose = require('mongoose');
const noteSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
module.exports = mongoose.model('Note', noteSchema);

// validators/noteSchemas.js
const { z } = require('zod');
exports.createNoteSchema = z.object({ text: z.string().min(1).max(2000) });
```

### 3) الـ controller
```js
// controllers/noteController.js
const Note = require('../models/Note');
const catchAsync = require('../utils/catchAsync');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

exports.list = catchAsync(async (req, res) => {
  const { docs, pagination } = await paginate(Note, { patient: req.patient.id }, req.query,
    { sortable: ['createdAt'], defaultSort: '-createdAt' });
  sendList(res, 'notes', docs, pagination);
});

exports.create = catchAsync(async (req, res) => {
  const note = await Note.create({ patient: req.patient.id, doctor: req.user.id, text: req.body.text });
  sendResponse(res, 201, { note });   // doctor من الـ token مش من الـ body
});
```

### 4) الـ routes
```js
// routes/noteRoutes.js
const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const checkPatientAccess = require('../middleware/checkPatientAccess');
const audit = require('../middleware/auditMiddleware');
const { fromParams } = require('../utils/patientSource');
const c = require('../controllers/noteController');
const { createNoteSchema } = require('../validators/noteSchemas');

router.use(protect, restrictTo('doctor'));
router.route('/patients/:id/notes')
  .get(checkPatientAccess(fromParams), audit('Note'), c.list)
  .post(validate(createNoteSchema), checkPatientAccess(fromParams), audit('Note'), c.create);
module.exports = router;
```
وفي `app.js`: `app.use('/api/v1', require('./routes/noteRoutes'));`

## شرط الانتهاء (Done)
- دكتور مربوط: POST ثم GET بيشتغلوا ويرجّعوا الشكل الصح (`results` و`pagination` في القائمة).
- دكتور مش مربوط ← 403. مريض ← 403. من غير token ← 401.
- الـ Audit بيسجل READ وCREATE.
- احفظ أمثلة الردود في Postman. الباقي بينسخ نفس الشكل.
