# المهمة 06 — التحاليل (LabResult) وحساب الـ status

## الهدف
إضافة وقراءة التحاليل، والـ `status` يتحسب في الباك اند (low / normal / high).

## المتطلبات
المهمة 05 خلصت (القالب + `paginate`).

## التفاصيل وطريقة التنفيذ

### 1) دالة الحساب (منفصلة عشان تتختبر)
```js
// utils/calcLabStatus.js
module.exports = (value, min, max) => {
  if (value < min) return 'low';
  if (value > max) return 'high';
  return 'normal';        // القيمة = min أو = max تبقى normal
};
```

### 2) الـ model والـ schema
```js
// models/LabResult.js
const labSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  testName: { type: String, required: true },
  value: { type: Number, required: true },
  unit: { type: String, required: true },
  referenceMin: { type: Number, required: true },
  referenceMax: { type: Number, required: true },
  status: { type: String, enum: ['normal', 'high', 'low'], required: true },
  date: { type: Date, default: Date.now },
  orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
});
labSchema.index({ patient: 1, date: -1 });
module.exports = mongoose.model('LabResult', labSchema);

// validators/labSchemas.js
const { z } = require('zod');
exports.createLabSchema = z.object({
  testName: z.string().min(1),
  value: z.number(),
  unit: z.string().min(1),
  referenceMin: z.number(),
  referenceMax: z.number(),
  date: z.coerce.date().optional(),
}).refine((d) => d.referenceMax >= d.referenceMin, { message: 'referenceMax must be >= referenceMin' });
```
الـ `status` مش في الـ schema، فلو اتبعت بيتشال.

### 3) الـ controller
```js
// controllers/labResultController.js
const LabResult = require('../models/LabResult');
const calcLabStatus = require('../utils/calcLabStatus');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { sendResponse, sendList } = require('../utils/sendResponse');
const { paginate } = require('../utils/paginate');

exports.list = catchAsync(async (req, res, next) => {
  const filter = { patient: req.patient.id };
  if (req.query.status !== undefined) {
    if (!['normal', 'high', 'low'].includes(req.query.status))
      return next(new AppError('Invalid status', 400));
    filter.status = req.query.status;
  }
  const { docs, pagination } = await paginate(LabResult, filter, req.query,
    { sortable: ['date', 'testName'], defaultSort: '-date' });
  sendList(res, 'labResults', docs, pagination);
});

exports.create = catchAsync(async (req, res) => {
  const { testName, value, unit, referenceMin, referenceMax, date } = req.body;
  const labResult = await LabResult.create({
    patient: req.patient.id, testName, value, unit, referenceMin, referenceMax, date,
    status: calcLabStatus(value, referenceMin, referenceMax),
    orderedBy: req.user.id,
  });
  sendResponse(res, 201, { labResult });
});
```
نفس الـ `list` هيتستخدم في `/me/lab-results` (مهمة 08).

### 4) الـ routes
```js
router.use(protect);
router.route('/patients/:id/lab-results')
  .get(restrictTo('doctor'), checkPatientAccess(fromParams), audit('LabResult'), c.list)
  .post(restrictTo('doctor'), validate(createLabSchema), checkPatientAccess(fromParams), audit('LabResult'), c.create);
```

## شرط الانتهاء (Done)
- POST بقيمة 9.8 ومرجع 12–16 → `status: "low"`، وقيمة 20 → `high`، وقيمة 14 → `normal`.
- الفلترة `?status=high` والـ pagination بيشتغلوا.
- مريض بيعمل POST → 403.
- مثال الرد مطابق لمثال LabResult في العقد، ومحفوظ في Postman.
