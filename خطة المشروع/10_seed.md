# المهمة 10 — الـ Seed Script (بيانات الديمو)

## الهدف
أمر واحد يجهّز حسابات وبيانات تجريبية، بحيث كل سيناريو في المناقشة (وفي الاختبار اليدوي) يتجرّب في ثواني. **بيانات وهمية بس.**

## المتطلبات
المهمة 06 خلصت (ابدأه بدري وحدّثه مع كل كيان جديد).

## التفاصيل وطريقة التنفيذ

### 1) الحسابات المقترحة
| الدور | الإيميل | ملاحظات |
|---|---|---|
| أدمن | admin@demo.com | — |
| دكتور 1 | doctor1@demo.com | مربوط بالمريض 1 و2 فقط |
| دكتور 2 | doctor2@demo.com | مربوط بالمريض 3 |
| مريض 1 | patient1@demo.com | عنده دكتور 1 |
| مريض 2 | patient2@demo.com | عنده دكتور 1 |
| مريض 3 | patient3@demo.com | عنده دكتور 2 |

باسورد موحّد للديمو (مثلًا من متغير `SEED_PASSWORD`).
التقسيم ده بيدّيك سيناريو "دكتور 1 يحاول يفتح المريض 3" → 403 جاهز للعرض.

### 2) الكود
```js
// seed/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.plugin(require('../utils/toJSON'));
const User = require('../models/User');
const Patient = require('../models/Patient');
const LabResult = require('../models/LabResult');
const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const Note = require('../models/Note');
const AuditLog = require('../models/AuditLog');
const calcLabStatus = require('../utils/calcLabStatus');

if (process.env.NODE_ENV === 'production' && process.argv[2] !== '--force') {
  console.error('Refusing to seed production without --force');
  process.exit(1);
}

const PASSWORD = process.env.SEED_PASSWORD || 'Demo@12345';

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Patient, LabResult, Medication, Appointment, Note, AuditLog]
    .map((M) => M.deleteMany({})));                       // idempotent: يمسح ويعيد

  const mk = (name, email, role) => User.create({ name, email, password: PASSWORD, role });
  const admin = await mk('Demo Admin', 'admin@demo.com', 'admin');
  const d1 = await mk('Dr. Omar Hassan', 'doctor1@demo.com', 'doctor');
  const d2 = await mk('Dr. Salma Nabil', 'doctor2@demo.com', 'doctor');
  const u1 = await mk('Sara Ali', 'patient1@demo.com', 'patient');
  const u2 = await mk('Ahmed Mostafa', 'patient2@demo.com', 'patient');
  const u3 = await mk('Mona Adel', 'patient3@demo.com', 'patient');

  const p1 = await Patient.create({ user: u1.id, dateOfBirth: '1995-04-12', gender: 'female', bloodType: 'A+', doctors: [d1.id] });
  const p2 = await Patient.create({ user: u2.id, dateOfBirth: '1988-09-30', gender: 'male', bloodType: 'O+', doctors: [d1.id] });
  const p3 = await Patient.create({ user: u3.id, dateOfBirth: '2001-01-20', gender: 'female', bloodType: 'B-', doctors: [d2.id] });

  const labs = [
    // [patient, doctor, test, value, unit, min, max]
    [p1, d1, 'Hemoglobin', 9.8, 'g/dL', 12, 16],        // low
    [p1, d1, 'Glucose', 92, 'mg/dL', 70, 100],          // normal
    [p1, d1, 'LDL Cholesterol', 165, 'mg/dL', 0, 130],  // high
    [p2, d1, 'Hemoglobin', 14.5, 'g/dL', 13, 17],       // normal
    [p2, d1, 'Creatinine', 1.8, 'mg/dL', 0.7, 1.3],     // high
    [p3, d2, 'TSH', 0.2, 'mIU/L', 0.4, 4.0],            // low
  ];
  for (const [p, d, testName, value, unit, referenceMin, referenceMax] of labs) {
    await LabResult.create({ patient: p.id, orderedBy: d.id, testName, value, unit, referenceMin, referenceMax,
      status: calcLabStatus(value, referenceMin, referenceMax), date: new Date() });
  }

  await Medication.create({ patient: p1.id, doctor: d1.id, name: 'Ferrous sulfate', dose: '325mg', frequency: 'once daily' });
  await Medication.create({ patient: p2.id, doctor: d1.id, name: 'Metformin', dose: '500mg', frequency: 'twice daily' });
  await Medication.create({ patient: p3.id, doctor: d2.id, name: 'Levothyroxine', dose: '50mcg', frequency: 'once daily' });
  await Appointment.create({ patient: p1.id, doctor: d1.id, date: new Date(Date.now() + 7 * 864e5), reason: 'Follow-up' });
  await Note.create({ patient: p1.id, doctor: d1.id, text: 'Iron deficiency suspected. Recheck in 4 weeks.' });

  console.log(`Seeded. Admin: admin@demo.com / ${PASSWORD}`);
  await mongoose.disconnect();
})();
```
أضف في `package.json`: `"seed": "node seed/seed.js"`.

### 3) ملاحظات
- بنستخدم `User.create` عشان hook الـ bcrypt يشتغل (ما تعملش `insertMany` للمستخدمين).
- على السيرفر المرفوع: `NODE_ENV=production npm run seed -- --force` (أو من الـ shell بتاع المنصة).
- سجّل حسابات الديمو في ملف `DEMO_ACCOUNTS.md` (من غير أي داتا حقيقية).

## شرط الانتهاء (Done)
- `npm run seed` مرتين ورا بعض بيطلّع نفس النتيجة (idempotent).
- تقدر تدخل بكل حساب وتشوف تحاليل فيها normal وhigh وlow.
- سيناريو "دكتور 1 على المريض 3" بيرجّع 403.
