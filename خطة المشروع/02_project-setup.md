# المهمة 02 — تأسيس المشروع والـ Walking Skeleton

## الهدف
سيرفر شغال، ومتصل بالداتابيز، وبيرد على `/api/v1/health`، وفيه الأدوات الأساسية (error handling وjSend) — ويفضّل يكون مرفوع من الأسبوع الأول.

## التفاصيل وطريقة التنفيذ

### 1) التهيئة
```bash
mkdir backend && cd backend && npm init -y
npm i express mongoose jsonwebtoken bcryptjs helmet cors express-rate-limit morgan dotenv zod
npm i -D nodemon jest supertest mongodb-memory-server
git init
```
الهيكل (من الـ Design Doc):
```
backend/
├── config/database.js
├── models/  controllers/  routes/  middleware/  utils/  services/  seed/  tests/
├── app.js        # بيعمل الـ app ويصدّره (للاختبارات)
├── server.js     # بيتصل بالداتابيز ويشغّل السيرفر
├── .env.example
└── .gitignore    # node_modules و.env
```

### 2) `.env.example`
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ehr
JWT_SECRET=change-me
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### 3) الـ utils
```js
// utils/AppError.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
module.exports = AppError;

// utils/catchAsync.js
module.exports = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// utils/sendResponse.js
exports.sendResponse = (res, statusCode, data) =>
  res.status(statusCode).json({ status: 'success', data });

exports.sendList = (res, key, docs, pagination) =>
  res.status(200).json({
    status: 'success',
    results: docs.length,
    pagination,
    data: { [key]: docs },
  });
```

### 4) تحويل `_id` إلى `id` وإخفاء الباسورد
```js
// utils/toJSON.js
module.exports = (schema) => {
  schema.set('toJSON', {
    versionKey: false,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.password;
      return ret;
    },
  });
};
```
سجّله مرة واحدة قبل تعريف أي model: `mongoose.plugin(require('./utils/toJSON'))` في `config/database.js` أو أول `app.js`.

### 5) الـ error handler (jSend)
```js
// middleware/errorMiddleware.js
const AppError = require('../utils/AppError');

module.exports = (err, req, res, next) => {
  let e = err;
  if (e.name === 'CastError') e = new AppError('Invalid id', 400);
  if (e.code === 11000) e = new AppError('Duplicate value', 400);
  if (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError')
    e = new AppError('Invalid or expired token', 401);

  if (e.isOperational) {
    return res.status(e.statusCode).json({ status: 'fail', data: { message: e.message } });
  }
  console.error(err); // مفيش stack للمستخدم
  res.status(500).json({ status: 'error', message: 'Something went wrong' });
};
```

### 6) `app.js`
```js
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();
app.set('trust proxy', 1);                       // مهم ورا Render/Railway (ip والـ rate limit)
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '10kb' }));

app.get('/api/v1/health', (req, res) =>
  res.json({ status: 'success', data: { ok: true } }));

// app.use('/api/v1/auth', require('./routes/authRoutes'));  ... بتتضاف مع كل مهمة

app.all('*', (req, res, next) => next(new AppError(`Cannot find ${req.originalUrl}`, 404)));
app.use(errorHandler);
module.exports = app;
```

### 7) `server.js`
```js
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.plugin(require('./utils/toJSON'));
const app = require('./app');

mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(process.env.PORT || 5000, () => console.log('Server running'));
});
```
(لازم الـ plugin يتسجل قبل ما أي model يتعمل require.)

### 8) ارفعه فورًا
اتبع `14_deployment.md` لحد ما `/api/v1/health` يرد من السيرفر المرفوع.

## شرط الانتهاء (Done)
- `npm run dev` بيشغّل السيرفر وبيتصل بالداتابيز.
- `GET /api/v1/health` بيرجّع `{ status: "success", data: { ok: true } }`.
- route مش موجود بيرجّع 404 بشكل jSend.
- الـ health مرفوع.
