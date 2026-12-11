# المهمة 04 — فحص الملكية (`checkPatientAccess`) والـ Audit Log

## الهدف
قلب المشروع: كل مستخدم يشوف بيانات اللي يخصه بس، وكل فتح أو تعديل لسجل مريض يتسجّل تلقائيًا.

## المتطلبات
المهمة 03 خلصت (فيه `protect` و`restrictTo` وmodels).

## التفاصيل وطريقة التنفيذ

### 1) دوال تحديد مصدر الـ patient
```js
// utils/patientSource.js
const Patient = require('../models/Patient');

exports.fromParams = (req) => req.params.id;            // /patients/:id/...
exports.fromQuery = (req) => req.query.patient;         // /fhir/Observation?patient=
exports.fromMe = async (req) => {                       // /me/*  (من الـ token)
  const p = await Patient.findOne({ user: req.user.id });
  return p && p.id;
};
exports.fromDocument = (Model) => async (req) => {      // /medications/:id , /appointments/:id
  const doc = await Model.findById(req.params.id);
  req.resource = doc;                                   // الـ controller بيستخدمه بعد كده
  return doc && String(doc.patient);
};
```

### 2) الـ middleware
```js
// middleware/checkPatientAccess.js
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

module.exports = (getPatientId) => catchAsync(async (req, res, next) => {
  const patientId = await getPatientId(req);
  if (!patientId) return next(new AppError('Patient not found', 404));
  const patient = await Patient.findById(patientId);
  if (!patient) return next(new AppError('Patient not found', 404));

  const { role, id } = req.user;
  const allowed =
    (role === 'patient' && String(patient.user) === id) ||
    (role === 'doctor' && patient.doctors.some((d) => String(d) === id));
  // الأدمن مش في الشرط = 403 على أي محتوى طبي

  if (!allowed) return next(new AppError('You do not have access to this patient', 403));
  req.patient = patient;
  next();
});
```

### 3) الـ Audit
```js
// models/AuditLog.js
const mongoose = require('mongoose');
const auditSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, enum: ['READ', 'CREATE', 'UPDATE', 'DELETE'], required: true },
  resource: String,
  resourceId: String,
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  ip: String,
}, { timestamps: { createdAt: true, updatedAt: false } });
auditSchema.index({ patient: 1, createdAt: -1 });
module.exports = mongoose.model('AuditLog', auditSchema);

// middleware/auditMiddleware.js
const AuditLog = require('../models/AuditLog');
const ACTIONS = { GET: 'READ', POST: 'CREATE', PATCH: 'UPDATE', PUT: 'UPDATE', DELETE: 'DELETE' };

module.exports = (resource) => (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 400) return;                 // نسجّل الناجح بس
    AuditLog.create({
      user: req.user.id,
      action: ACTIONS[req.method],
      resource,
      resourceId: req.resource ? req.resource.id : req.params.id,
      patient: req.patient && req.patient.id,
      ip: req.ip,
    }).catch((e) => console.error('audit failed', e.message));   // الفشل ما يوقّعش الطلب
  });
  next();
};
```

### 4) ترتيب الـ middleware في أي route طبي
```
validate → protect → restrictTo → checkPatientAccess → audit → controller
```
(`protect` و`restrictTo` قبل أي query في الداتابيز. والـ audit بعد الفحص عشان `req.patient` يبقى موجود.)

### 5) ملاحظات
- لو الـ id مش صالح، `CastError` بيتحول لـ 400 في الـ error handler.
- 404 لو الـ patient/المستند مش موجود، و403 لو موجود بس مش بتاعك.
- `/doctor/patients` مفيهوش patient في الـ URL، فمش بيعدّي على `checkPatientAccess` (بيتفلتر بـ `doctors: req.user.id`).
- `ip` صحيح بس لو `trust proxy` متظبط.

## شرط الانتهاء (Done)
- جرّب route تجريبي (أو Note) بـ 3 مستخدمين: مريض صاحب الملف، دكتور مربوط، دكتور مش مربوط، وأدمن.
- النتيجة: مريض/دكتور مربوط → 200، دكتور مش مربوط → 403، أدمن → 403.
- كل 200 بيضيف سجل في `AuditLog`.
