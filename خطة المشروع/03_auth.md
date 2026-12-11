# المهمة 03 — الـ Auth والـ Roles

## الهدف
تسجيل مريض، ودخول، وحماية الـ routes، وفحص الدور — بأمان حسب الـ checklist.

## المتطلبات
المهمة 02 خلصت.

## التفاصيل وطريقة التنفيذ

### 1) الـ models
```js
// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  isActive: { type: Boolean, default: true },
  passwordChangedAt: Date,
}, { timestamps: { createdAt: true, updatedAt: false } });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.correctPassword = (plain, hash) => bcrypt.compare(plain, hash);
module.exports = mongoose.model('User', userSchema);

// models/Patient.js
const patientSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  dateOfBirth: Date,
  gender: String,
  bloodType: String,
  doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
});
module.exports = mongoose.model('Patient', patientSchema);
```

### 2) الـ validate middleware وschemas (Zod)
```js
// middleware/validateMiddleware.js
const AppError = require('../utils/AppError');
module.exports = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success)
    return next(new AppError(r.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', '), 400));
  req.body = r.data;   // Zod بيشيل الحقول الزيادة (يحمي من mass assignment)
  next();
};

// validators/authSchemas.js
const { z } = require('zod');
exports.registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.string().optional(),
  bloodType: z.string().optional(),
});
exports.loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
exports.updatePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8) });
```

### 3) الـ controllers
```js
// controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/sendResponse');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

exports.register = catchAsync(async (req, res) => {
  const { name, email, password, dateOfBirth, gender, bloodType } = req.body;
  const user = await User.create({ name, email, password, role: 'patient' }); // role دايمًا patient
  try {
    await Patient.create({ user: user.id, dateOfBirth, gender, bloodType });
  } catch (e) {
    await User.findByIdAndDelete(user.id);   // ما نسيبش User من غير Patient
    throw e;
  }
  sendResponse(res, 201, { token: signToken(user.id), user });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive || !(await user.correctPassword(password, user.password)))
    return next(new AppError('Email or password is incorrect', 401));  // رسالة عامة
  sendResponse(res, 200, { token: signToken(user.id), user });
});

exports.me = (req, res) => sendResponse(res, 200, { user: req.user });

exports.updatePassword = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.correctPassword(req.body.currentPassword, user.password)))
    return next(new AppError('Current password is incorrect', 401));
  user.password = req.body.newPassword;
  await user.save();
  sendResponse(res, 200, { token: signToken(user.id) });
});
```

### 4) `protect` و`restrictTo`
```js
// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.protect = catchAsync(async (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return next(new AppError('Please log in', 401));
  const decoded = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) return next(new AppError('Account not available', 401));
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000))
    return next(new AppError('Password changed, please log in again', 401));
  req.user = user;
  next();
});

// middleware/roleMiddleware.js
const AppError = require('../utils/AppError');
exports.restrictTo = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new AppError('You do not have permission', 403));
```

### 5) الـ routes والـ rate limit
```js
// routes/authRoutes.js
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/authController');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const s = require('../validators/authSchemas');

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

router.post('/register', validate(s.registerSchema), c.register);
router.post('/login', loginLimiter, validate(s.loginSchema), c.login);
router.get('/me', protect, c.me);
router.patch('/update-password', protect, validate(s.updatePasswordSchema), c.updatePassword);
module.exports = router;
```
وفي `app.js`: `app.use('/api/v1/auth', require('./routes/authRoutes'));`
(الـ rate limit بيتعطّل في الاختبارات: `max: process.env.NODE_ENV === 'test' ? 1000 : 10`.)

### 6) ملاحظات أمان
- الباسورد hash مش encryption: الـ hash اتجاه واحد ومفيش طريقة ترجّعه، وده المطلوب في تخزين الباسوردات.
- `JWT_SECRET` قوي وفي `.env` بس.
- ما ترجّعش الباسورد أبدًا (`select: false` + الـ toJSON).
- الفرق بين 401 (مش مسجل دخول / token غلط) و403 (مسجل بس مش مسموح).

## شرط الانتهاء (Done)
- register بيتجاهل `role: "admin"` في الـ body وبيعمل patient.
- login بباسورد غلط → 401 برسالة عامة، ومستخدم معطّل مايقدرش يدخل.
- route محمي من غير token → 401.
- Postman collection فيها environment، وscript بيحفظ الـ token بعد login.
