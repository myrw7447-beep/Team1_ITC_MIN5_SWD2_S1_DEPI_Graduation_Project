# المهمة 01 — تحديث العقد (قبل أي كود)

## الهدف
العقد في الـ PDF مش كاتب كل الـ request bodies، وفيه قرارات اتحسمت بعد كتابته. نكتبها في مكان واحد عشان تبقى المرجع (وعشان الـ AI اللي هيولّد الفرونت يمشي عليها).

## التفاصيل وطريقة التنفيذ

### 1) قواعد الـ ids
- كل `:id` في `/patients/:id` وكل حقل `patient` (LabResult / Medication / Appointment / Note / AuditLog) = **Patient id**.
- `Patient.user` و`Patient.doctors` و`orderedBy` و`doctor` = **User id**.
- `/doctor/patients` و`/me/profile` بيرجّعوا `id` (Patient) و`user: { id, name, email }`.

### 2) الـ request bodies
```json
// POST /auth/register
{ "name": "Sara Ali", "email": "sara@demo.com", "password": "Passw0rd!", "dateOfBirth": "1995-04-12", "gender": "female", "bloodType": "A+" }

// POST /auth/login   ->  data: { "token": "...", "user": { ... } }
{ "email": "sara@demo.com", "password": "Passw0rd!" }

// PATCH /auth/update-password
{ "currentPassword": "...", "newPassword": "..." }

// POST /admin/users
{ "name": "Dr. Omar", "email": "omar@demo.com", "password": "Passw0rd!", "role": "doctor" }

// PATCH /admin/users/:id
{ "isActive": false }          // أو { "role": "admin" }

// PATCH /admin/patients/:id/doctors   (استبدال كامل للقائمة)
{ "doctors": ["<doctorUserId>", "<doctorUserId2>"] }

// POST /patients/:id/lab-results      (status مش بيتبعت، بيتحسب)
{ "testName": "Hemoglobin", "value": 9.8, "unit": "g/dL", "referenceMin": 12, "referenceMax": 16, "date": "2026-11-20T09:30:00.000Z" }

// POST /patients/:id/medications
{ "name": "Metformin", "dose": "500mg", "frequency": "twice daily", "startDate": "2026-11-20", "endDate": null }

// PATCH /medications/:id
{ "dose": "850mg" }            // أو { "isActive": false } للإيقاف

// POST /patients/:id/notes
{ "text": "Patient reports improvement." }

// POST /patients/:id/appointments
{ "date": "2026-12-10T10:00:00.000Z", "reason": "Follow-up" }

// PATCH /appointments/:id
{ "status": "cancelled" }      // أو { "date": "...", "reason": "..." }
```

### 3) الـ query params
- القوائم كلها: `?page=1&limit=10&sort=-date`
- `/me/lab-results` و`/patients/:id/lab-results`: `?status=normal|high|low`
- `/doctor/patients`: `?search=<جزء من الاسم>`
- `/admin/users`: `?role=patient|doctor|admin`
- `/admin/audit-logs`: `?user=<id>&patient=<id>&from=<ISO>&to=<ISO>`
- `/fhir/Observation` و`/fhir/MedicationRequest`: `?patient=<Patient id>` (إجباري)

### 4) استثناء الـ FHIR
- النجاح: المورد خام من غير غلاف `data`، و`Content-Type: application/fhir+json`.
- القوائم: `Bundle` من نوع `searchset` فيه `total` و`entry[]`، من غير pagination.
- الأخطاء (401 / 403 / 404 / 400): jSend زي باقي الـ API.

### 5) قاعدة التعديل
أي دكتور من أطباء المريض يقدر يعدّل الأدوية والمواعيد (مش بس اللي كتبها).

### 6) الحقول اللي ممنوع تتبعت في الـ body
`role` (في register)، `status` (في LabResult)، `patient`، `doctor`، `orderedBy`، `id`. الـ Zod بيشيلهم.

## شرط الانتهاء (Done)
- ملف العقد (Markdown) محدّث وفيه الأقسام اللي فوق.
- كل endpoint ليه مثال body، وبعدين هتضيف مثال response حقيقي بعد ما تبنيه.
