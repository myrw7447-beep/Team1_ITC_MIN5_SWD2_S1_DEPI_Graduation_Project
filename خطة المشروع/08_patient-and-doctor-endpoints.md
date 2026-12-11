# المهمة 08 — endpoints المريض والدكتور (القراءة)

## الهدف
- المريض: `/me/profile` و`/me/lab-results` و`/me/medications` و`/me/appointments`.
- الدكتور: `/doctor/patients` (بحث + pagination) و`/patients/:id` (ملف المريض).

## المتطلبات
المهام 06 و07 خلصت.

## التفاصيل وطريقة التنفيذ

### 1) مسارات المريض (الـ id من الـ token)
```js
// routes/meRoutes.js
router.use(protect, restrictTo('patient'));
router.get('/me/profile', checkPatientAccess(fromMe), audit('Patient'), meCtrl.profile);
router.get('/me/lab-results', checkPatientAccess(fromMe), audit('LabResult'), labCtrl.list);
router.get('/me/medications', checkPatientAccess(fromMe), audit('Medication'), medCtrl.list);
router.get('/me/appointments', checkPatientAccess(fromMe), audit('Appointment'), apptCtrl.list);
```
نفس الـ controllers بتاعة الدكتور بتشتغل، لأنها كلها بتعتمد على `req.patient`. ده فايدة تجميع الفحص في middleware.

```js
// controllers/meController.js
exports.profile = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id)
    .populate('user', 'name email')
    .populate('doctors', 'name email');
  sendResponse(res, 200, { patient });
});
```
المريض **ما بيبعتش id** في الـ URL أبدًا، فمفيش طريقة يطلب مريض تاني.

### 2) قائمة مرضى الدكتور
```js
// controllers/patientController.js
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.listMine = catchAsync(async (req, res) => {
  const filter = { doctors: req.user.id };
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const users = await User.find({
      role: 'patient',
      name: new RegExp(escapeRegex(req.query.search.trim()), 'i'),
    }).select('_id');
    filter.user = { $in: users.map((u) => u._id) };
  }
  const { docs, pagination } = await paginate(Patient, filter, req.query,
    { sortable: ['createdAt'], defaultSort: '-_id', populate: { path: 'user', select: 'name email' } });
  sendList(res, 'patients', docs, pagination);
});

exports.getOne = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id)
    .populate('user', 'name email').populate('doctors', 'name email');
  sendResponse(res, 200, { patient });
});
```
- `typeof ... === 'string'` بيمنع حقن operators زي `?search[$ne]=x`.
- escape للـ regex عشان المستخدم ما يبعتش regex خبيث.

```js
router.get('/doctor/patients', protect, restrictTo('doctor'), patientCtrl.listMine);
router.get('/patients/:id', protect, restrictTo('doctor'),
  checkPatientAccess(fromParams), audit('Patient'), patientCtrl.getOne);
```

## شرط الانتهاء (Done)
- مريض شايف تحاليله فقط، وما فيش أي route يخليه يوصل لمريض تاني.
- دكتور بيشوف مرضاه بس، والبحث بالاسم شغال.
- `GET /patients/:id` لمريض مش بتاع الدكتور → 403.
- ردود `/me/profile` و`/doctor/patients` فيها `id` (Patient) و`user: { id, name, email }` زي العقد.
