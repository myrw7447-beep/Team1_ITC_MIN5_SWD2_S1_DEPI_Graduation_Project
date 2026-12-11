# المهمة 07 — الأدوية والمواعيد

## الهدف
وصف دواء وتعديله/إيقافه، وحجز موعد وتعديله/إلغاؤه — بنفس القالب، مع الحالة الخاصة بالـ `PATCH`.

## المتطلبات
المهمة 05 خلصت (ويفضّل 06).

## التفاصيل وطريقة التنفيذ

### 1) الـ models
```js
// models/Medication.js
const medSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  dose: { type: String, required: true },
  frequency: { type: String, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  isActive: { type: Boolean, default: true },
});

// models/Appointment.js
const apptSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
});
```

### 2) الـ Zod schemas
```js
const { z } = require('zod');
exports.createMedSchema = z.object({
  name: z.string().min(1), dose: z.string().min(1), frequency: z.string().min(1),
  startDate: z.coerce.date().optional(), endDate: z.coerce.date().nullable().optional(),
});
exports.updateMedSchema = z.object({
  dose: z.string().min(1), frequency: z.string().min(1),
  endDate: z.coerce.date().nullable(), isActive: z.boolean(),
}).partial();

exports.createApptSchema = z.object({ date: z.coerce.date(), reason: z.string().min(1) });
exports.updateApptSchema = z.object({
  date: z.coerce.date(), reason: z.string().min(1),
  status: z.enum(['scheduled', 'completed', 'cancelled']),
}).partial();
```
مفيش `patient` ولا `doctor` في أي schema، فمستحيل يتغيروا من الـ body.

### 3) الـ controllers
```js
// POST /patients/:id/medications
exports.create = catchAsync(async (req, res) => {
  const medication = await Medication.create({ ...req.body, patient: req.patient.id, doctor: req.user.id });
  sendResponse(res, 201, { medication });
});

// GET /patients/:id/medications   (فلتر اختياري ?isActive=true)
exports.list = catchAsync(async (req, res) => {
  const filter = { patient: req.patient.id };
  if (req.query.isActive === 'true' || req.query.isActive === 'false') filter.isActive = req.query.isActive === 'true';
  const { docs, pagination } = await paginate(Medication, filter, req.query,
    { sortable: ['startDate', 'name'], defaultSort: '-startDate' });
  sendList(res, 'medications', docs, pagination);
});

// PATCH /medications/:id    (req.resource جه من fromDocument)
exports.update = catchAsync(async (req, res) => {
  req.resource.set(req.body);
  await req.resource.save();
  sendResponse(res, 200, { medication: req.resource });
});
```
المواعيد بنفس الشكل (`appointments` بدل `medications`).

### 4) الـ routes (الحالة الخاصة)
```js
router.route('/patients/:id/medications')
  .get(restrictTo('doctor'), checkPatientAccess(fromParams), audit('Medication'), c.list)
  .post(restrictTo('doctor'), validate(createMedSchema), checkPatientAccess(fromParams), audit('Medication'), c.create);

// مفيش patient في الـ URL، فبنجيبه من المستند الأول
router.patch('/medications/:id',
  restrictTo('doctor'), validate(updateMedSchema),
  checkPatientAccess(fromDocument(Medication)), audit('Medication'), c.update);

router.patch('/appointments/:id',
  restrictTo('doctor'), validate(updateApptSchema),
  checkPatientAccess(fromDocument(Appointment)), audit('Appointment'), c2.update);
```
(القاعدة: أي دكتور من أطباء المريض يقدر يعدّل.)

## شرط الانتهاء (Done)
- دكتور مربوط يوصف دواء، يعدّله، ويوقفه (`isActive: false`).
- دكتور مش مربوط بيعمل `PATCH` على دواء مريض تاني → 403 (ده اختبار لازم).
- id دواء مش موجود → 404، وid غلط الشكل → 400.
- نفس الشيء للمواعيد (cancel بـ `status: "cancelled"`).
