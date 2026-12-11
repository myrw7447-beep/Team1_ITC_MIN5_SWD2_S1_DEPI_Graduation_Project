# المهمة 11 — اختبارات Jest

## الهدف
8–10 اختبارات مركّزة على الـ Auth والصلاحيات (الخطة بتقول دول كفاية).

## المتطلبات
المهام 03–09 شغالة. و`app.js` بيصدّر الـ app من غير ما يعمل `listen`.

## التفاصيل وطريقة التنفيذ

### 1) الإعداد
`package.json`:
```json
"scripts": { "test": "jest --runInBand" },
"jest": { "testEnvironment": "node", "setupFiles": ["<rootDir>/tests/env.js"] }
```
```js
// tests/env.js
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1d';
process.env.FRONTEND_URL = 'http://localhost:5173';
```
```js
// tests/helpers.js
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
mongoose.plugin(require('../utils/toJSON'));
const app = require('../app');
let mongo;
exports.app = app;
exports.connect = async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); };
exports.disconnect = async () => { await mongoose.disconnect(); await mongo.stop(); };
exports.login = async (email, password = 'Passw0rd!') =>
  (await request(app).post('/api/v1/auth/login').send({ email, password })).body.data.token;
```
(سجّل الـ toJSON plugin قبل require للـ app/models.)

### 2) داتا الاختبار
في `beforeEach` اعمل مستخدمين (مريض 1، مريض 2، دكتور مربوط بمريض 1، دكتور تاني، أدمن) بالـ models مباشرة، وتحليل واحد لمريض 1.

### 3) الاختبارات المقترحة
1. register بيتجاهل `role: "admin"` وبيعمل patient.
2. login بباسورد غلط → 401 برسالة `Email or password is incorrect`.
3. route محمي من غير token → 401.
4. مريض 2 يحاول `GET /patients/:patient1Id` → 403.
5. مريض يحاول `POST /patients/:id/lab-results` → 403.
6. دكتور مش مربوط → 403، والدكتور المربوط → 200.
7. أدمن على بيانات طبية → 403.
8. `calcLabStatus`: القيمة = min و= max → normal، وأقل → low، وأعلى → high.
9. قراءة تحاليل بتضيف سجل `AuditLog` (action: READ).
10. مستخدم معطّل مايقدرش يعمل login.

### 4) مثال اختبار
```js
const request = require('supertest');
const { app, login } = require('./helpers');

test('doctor not linked to patient gets 403', async () => {
  const token = await login('doctor2@test.com');
  const res = await request(app)
    .get(`/api/v1/patients/${patient1.id}/lab-results`)
    .set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(403);
  expect(res.body.status).toBe('fail');
});
```
بعد الـ `finish` الـ audit بيتكتب async، فللاختبار 9 استنى شوية (`await new Promise(r => setTimeout(r, 50))`) قبل ما تعدّ السجلات.

## شرط الانتهاء (Done)
- `npm test` كله أخضر.
- الاختبارات 4 و6 و7 (الصلاحيات) بتفشل لو شلت `checkPatientAccess` (جرّب ده مرة عشان تتأكد إنها بتحمي فعلًا).
