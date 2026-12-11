# المهمة 09 — الأدمن: المستخدمين والـ Audit Logs

## الهدف
إدارة المستخدمين، وربط الدكاترة بالمرضى، ومراجعة سجل المراجعة. الأدمن **مش بيشوف المحتوى الطبي**.

## المتطلبات
المهمة 04 خلصت.

## التفاصيل وطريقة التنفيذ

### 1) الـ schemas
```js
const { z } = require('zod');
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

exports.createUserSchema = z.object({
  name: z.string().min(2), email: z.string().email(), password: z.string().min(8),
  role: z.enum(['doctor', 'admin']),
});
exports.updateUserSchema = z.object({
  isActive: z.boolean(), role: z.enum(['patient', 'doctor', 'admin']),
}).partial();
exports.linkDoctorsSchema = z.object({ doctors: z.array(objectId) });
```

### 2) الـ controllers
```js
exports.listUsers = catchAsync(async (req, res) => {
  const filter = {};
  if (['patient', 'doctor', 'admin'].includes(req.query.role)) filter.role = req.query.role;
  const { docs, pagination } = await paginate(User, filter, req.query,
    { sortable: ['createdAt', 'name'], defaultSort: '-createdAt' });
  sendList(res, 'users', docs, pagination);
});

exports.createUser = catchAsync(async (req, res) => {
  const user = await User.create(req.body);        // role = doctor | admin فقط
  sendResponse(res, 201, { user });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  if (req.params.id === req.user.id)
    return next(new AppError('You cannot modify your own account here', 400));  // الأدمن ما يعطّلش نفسه
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!user) return next(new AppError('User not found', 404));
  sendResponse(res, 200, { user });
});

// :id هنا = Patient id (نفس القرار)
exports.linkDoctors = catchAsync(async (req, res, next) => {
  const ids = [...new Set(req.body.doctors)];
  const count = await User.countDocuments({ _id: { $in: ids }, role: 'doctor', isActive: true });
  if (count !== ids.length) return next(new AppError('All ids must be active doctors', 400));
  const patient = await Patient.findByIdAndUpdate(req.params.id, { doctors: ids }, { new: true });
  if (!patient) return next(new AppError('Patient not found', 404));
  sendResponse(res, 200, { patient });
});

exports.listAuditLogs = catchAsync(async (req, res) => {
  const filter = {};
  for (const k of ['user', 'patient']) {
    if (typeof req.query[k] === 'string' && /^[a-f\d]{24}$/i.test(req.query[k])) filter[k] = req.query[k];
  }
  const range = {};
  if (req.query.from && !isNaN(new Date(req.query.from))) range.$gte = new Date(req.query.from);
  if (req.query.to && !isNaN(new Date(req.query.to))) range.$lte = new Date(req.query.to);
  if (Object.keys(range).length) filter.createdAt = range;
  const { docs, pagination } = await paginate(AuditLog, filter, req.query,
    { sortable: ['createdAt'], defaultSort: '-createdAt',
      populate: [{ path: 'user', select: 'name role' }] });
  sendList(res, 'auditLogs', docs, pagination);
});
```
القرار هنا: الربط **استبدال كامل** للقائمة (`doctors: [...]`). وده مكتوب في العقد (مهمة 01).

### 3) الـ routes
```js
router.use('/admin', protect, restrictTo('admin'));
router.route('/admin/users').get(c.listUsers).post(validate(createUserSchema), c.createUser);
router.patch('/admin/users/:id', validate(updateUserSchema), c.updateUser);
router.patch('/admin/patients/:id/doctors', validate(linkDoctorsSchema), c.linkDoctors);
router.get('/admin/audit-logs', c.listAuditLogs);
```
الأدمن مابيعديش على `checkPatientAccess`، وأي route طبي بيرجّعله 403 أصلًا.

## شرط الانتهاء (Done)
- الأدمن ينشئ دكتور، ويعطّل حساب (والمعطّل مايقدرش يعمل login)، ويربط دكتور بمريض.
- دكتور/مريض على أي `/admin/*` → 403.
- `audit-logs` بتتفلتر بالمستخدم والمريض والتاريخ.
- الأدمن ما يقدرش يعدّل حسابه، ومايقدرش يشوف تحاليل (403).
