# عقد الـ API المرجعي — بوابة المريض للسجلات الطبية (EHR Patient Portal)

هذا الملف هو **المرجع الوحيد الموحّد** لشكل الطلبات والردود وقواعد الـ API، ويجمع بين العقد الأساسي في ملف الخطة والتحديثات والقرارات المحسومة في [01_contract-updates.md](file:///c:/Users/Eslam3bkr/Desktop/DEPI/project/%D8%AE%D8%B7%D8%A9%20%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9/01_contract-updates.md).

---

## 1. القواعد العامة (General Rules)

| البند | القيمة / القاعدة |
|---|---|
| **Base URL** | `/api/v1` |
| **صيغة البيانات** | JSON (`application/json`) — عدا نجاح FHIR يكون `application/fhir+json` |
| **تسمية الحقول** | `camelCase` |
| **التواريخ** | صيغة `ISO 8601` (مثل `2026-11-20T09:30:00.000Z`) |
| **المعرّف (ID)** | اسمه `id` (نص `string`) — يتم تحويل `_id` تلقائيًا عبر `toJSON` plugin |
| **الـ Authentication** | Header: `Authorization: Bearer <token>` مع كل طلب محمي |
| **الـ Pagination** | `?page=1&limit=10&sort=-date` |
| **Status Codes** | `200` نجاح، `201` إنشاء، `400` داتا غلط، `401` مش مسجل دخول، `403` مسجل بس مش مسموح، `404` مش موجود، `500` خطأ سيرفر |

---

## 2. قواعد المعرّفات (ID Ownership Rules)

- كل `:id` في `/patients/:id/...` وكل حقل `patient` في (`LabResult`, `Medication`, `Appointment`, `Note`, `AuditLog`) = **`Patient id`** (مش `User id`).
- الحقول `Patient.user` و`Patient.doctors[]` و`LabResult.orderedBy` و`Medication.doctor` و`Appointment.doctor` و`Note.doctor` و`AuditLog.user` = **`User id`**.
- الردود في `/doctor/patients` و`/me/profile` ترجع `id` (للمريض `Patient`) ومعه `user: { id, name, email }`.

---

## 3. شكل الردود الموحّد (jSend)

### نجاح (عنصر واحد)
```json
{
  "status": "success",
  "data": {
    "labResult": {
      "id": "6740a1f2c3d4e5f607182930",
      "patient": "6740a0aa11bb22cc33dd44ee",
      "testName": "Hemoglobin",
      "value": 9.8,
      "unit": "g/dL",
      "referenceMin": 12,
      "referenceMax": 16,
      "status": "low",
      "date": "2026-11-20T09:30:00.000Z"
    }
  }
}
```

### نجاح (قائمة مع Pagination)
```json
{
  "status": "success",
  "results": 10,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  },
  "data": {
    "labResults": [
      { "id": "..." }
    ]
  }
}
```

### فشل بسبب البيانات أو الصلاحيات (`400` / `401` / `403` / `404`)
```json
{
  "status": "fail",
  "data": {
    "message": "You do not have access to this patient"
  }
}
```

### خطأ في السيرفر (`500`)
```json
{
  "status": "error",
  "message": "Something went wrong"
}
```

### استثناء FHIR
- **عند النجاح (`200`)**: المورد **خام** من غير غلاف `data`، مع `Content-Type: application/fhir+json`.
- **القوائم (`/fhir/Observation`, `/fhir/MedicationRequest`)**: ترجع `Bundle` من نوع `searchset` فيه `total` و`entry[]`، من غير pagination.
- **الأخطاء (`400` / `401` / `403` / `404`)**: ترجع بصيغة **jSend** زي باقي الـ API.

---

## 4. الكيانات (Models) ومنطق التلوين

| الكيان | الحقول |
|---|---|
| **User** | `id`, `name`, `email`, `password` (hashed, never returned), `role`: `patient\|doctor\|admin`, `isActive`, `createdAt` |
| **Patient** | `id`, `user` (ref User), `dateOfBirth`, `gender` (`male\|female\|other\|unknown`), `bloodType`, `doctors`: `[User ids]` |
| **LabResult** | `id`, `patient`, `testName`, `value`, `unit`, `referenceMin`, `referenceMax`, `status`: `normal\|high\|low`, `date`, `orderedBy` |
| **Medication** | `id`, `patient`, `doctor`, `name`, `dose`, `frequency`, `startDate`, `endDate`, `isActive` |
| **Appointment** | `id`, `patient`, `doctor`, `date`, `reason`, `status`: `scheduled\|completed\|cancelled` |
| **Note** | `id`, `patient`, `doctor`, `text`, `createdAt` |
| **AuditLog** | `id`, `user`, `action`: `READ\|CREATE\|UPDATE\|DELETE`, `resource`, `resourceId`, `patient`, `ip`, `createdAt` |

### منطق التلوين للتحاليل (Backend + Frontend)
- في **الباك اند**: يحسب `status` تلقائيًا:
  - `value < referenceMin` → `low`
  - `value > referenceMax` → `high`
  - غير ذلك (بما فيه المساواة للحدين) → `normal`
- في **الفرونت اند**: التلوين حسب حقل `status` فقط (ممنوع وضع منطق طبي في الفرونت):
  - `normal` → أخضر (`green`)
  - `high` → أحمر (`red`)
  - `low` → برتقالي (`orange`)

---

## 5. قائمة الـ Endpoints الكاملة

> الأدوار: **P** = مريض (بياناته هو بس) | **D** = دكتور (لمرضاه بس) | **A** = أدمن (إدارة + Audit فقط، ممنوع من المحتوى الطبي)

### 5.1 Health Check
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `GET` | `/api/v1/health` | عام | التأكد من عمل السيرفر |

### 5.2 Auth (`/auth`)
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | عام | تسجيل مريض جديد (`role` دائمًا `patient` من السيرفر) |
| `POST` | `/api/v1/auth/login` | عام | تسجيل الدخول وإرجاع `token` + `user` |
| `GET` | `/api/v1/auth/me` | الكل (مسجل) | بيانات المستخدم الحالي |
| `PATCH` | `/api/v1/auth/update-password` | الكل (مسجل) | تغيير كلمة المرور وإرجاع `token` جديد |

### 5.3 المريض (`/me` — الـ id من الـ token مش من الـ URL)
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `GET` | `/api/v1/me/profile` | P | الملف الشخصي والطبي الأساسي مع الأطباء المرتبطين |
| `PATCH` | `/api/v1/me/profile` | P | تحديث الاسم والبريد والهاتف والبيانات الطبية الأساسية |
| `GET` | `/api/v1/me/lab-results` | P | التحاليل مع `status` + فلترة + pagination |
| `GET` | `/api/v1/me/medications` | P | الأدوية (+ فلترة اختيارية `isActive`) |
| `GET` | `/api/v1/me/appointments` | P | المواعيد |
| `POST` | `/api/v1/me/appointments` | P | طلب موعد مع طبيب مرتبط مسبقًا بملف المريض |

### 5.4 الدكتور (لمرضاه فقط عبر `checkPatientAccess`)
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `GET` | `/api/v1/doctor/patients` | D | قائمة مرضى الدكتور (بحث `?search=` + pagination) |
| `GET` | `/api/v1/patients/:id` | D | ملف المريض |
| `GET` | `/api/v1/patients/:id/lab-results` | D | تحاليل المريض (`?status=` + pagination) |
| `POST` | `/api/v1/patients/:id/lab-results` | D | إضافة تحليل (`status` بيتحسب تلقائيًا) |
| `GET` | `/api/v1/patients/:id/medications` | D | أدوية المريض |
| `POST` | `/api/v1/patients/:id/medications` | D | وصف دواء جديد |
| `PATCH` | `/api/v1/medications/:id` | D | تعديل أو إيقاف دواء (أي دكتور من أطباء المريض) |
| `GET` | `/api/v1/patients/:id/notes` | D | ملاحظات المريض |
| `POST` | `/api/v1/patients/:id/notes` | D | إضافة ملاحظة طبية |
| `POST` | `/api/v1/patients/:id/appointments` | D | حجز موعد |
| `PATCH` | `/api/v1/appointments/:id` | D | تعديل أو إلغاء موعد (أي دكتور من أطباء المريض) |

### 5.5 الأدمن (`/admin` — بدون وصول للمحتوى الطبي)
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `GET` | `/api/v1/admin/users` | A | كل المستخدمين (فلترة بـ `role` + pagination) |
| `POST` | `/api/v1/admin/users` | A | إنشاء دكتور أو أدمن |
| `PATCH` | `/api/v1/admin/users/:id` | A | تفعيل/تعطيل حساب (`isActive`) أو تغيير `role` |
| `PATCH` | `/api/v1/admin/patients/:id/doctors` | A | استبدال كامل لقائمة أطباء المريض |
| `GET` | `/api/v1/admin/audit-logs` | A | سجل المراجعة (فلترة بـ `user`, `patient`, `from`, `to`) |

### 5.6 FHIR (قراءة فقط — بنفس قواعد الصلاحيات)
| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| `GET` | `/api/v1/fhir/Patient/:id` | P / D | بيانات المريض بصيغة `FHIR Patient` |
| `GET` | `/api/v1/fhir/Observation?patient=:id` | P / D | التحاليل بصيغة `FHIR Bundle (Observation)` |
| `GET` | `/api/v1/fhir/MedicationRequest?patient=:id` | P / D | الأدوية بصيغة `FHIR Bundle (MedicationRequest)` |

---

## 6. أمثلة الـ Request Bodies والـ Query Params

### 6.1 Request Bodies

```jsonc
// POST /api/v1/auth/register
{
  "name": "Sara Ali",
  "email": "sara@demo.com",
  "password": "Passw0rd!",
  "dateOfBirth": "1995-04-12",
  "gender": "female",
  "bloodType": "A+"
}

// POST /api/v1/auth/login  ->  data: { "token": "...", "user": { ... } }
{
  "email": "sara@demo.com",
  "password": "Passw0rd!"
}

// PATCH /api/v1/auth/update-password
{
  "currentPassword": "Passw0rd!",
  "newPassword": "NewPassw0rd!"
}

// POST /api/v1/admin/users
{
  "name": "Dr. Omar",
  "email": "omar@demo.com",
  "password": "Passw0rd!",
  "role": "doctor"
}

// PATCH /api/v1/admin/users/:id
{ "isActive": false }
// أو
{ "role": "admin" }

// PATCH /api/v1/admin/patients/:id/doctors   (استبدال كامل للقائمة)
{
  "doctors": ["<doctorUserId>", "<doctorUserId2>"]
}

// POST /api/v1/patients/:id/lab-results      (status لا يُرسل، يُحسب في السيرفر)
{
  "testName": "Hemoglobin",
  "value": 9.8,
  "unit": "g/dL",
  "referenceMin": 12,
  "referenceMax": 16,
  "date": "2026-11-20T09:30:00.000Z"
}

// POST /api/v1/patients/:id/medications
{
  "name": "Metformin",
  "dose": "500mg",
  "frequency": "twice daily",
  "startDate": "2026-11-20",
  "endDate": null
}

// PATCH /api/v1/medications/:id
{ "dose": "850mg" }
// أو للإيقاف:
{ "isActive": false }

// POST /api/v1/patients/:id/notes
{
  "text": "Patient reports improvement."
}

// POST /api/v1/patients/:id/appointments
{
  "date": "2026-12-10T10:00:00.000Z",
  "reason": "Follow-up"
}

// PATCH /api/v1/appointments/:id
{ "status": "cancelled" }
// أو
{ "date": "2026-12-12T10:00:00.000Z", "reason": "Rescheduled follow-up" }
```

### 6.2 الحقول الممنوعة في الـ Body
الحقول التالية لا تُقبل من العميل ويقوم **Zod** بإزالتها تلقائيًا لمنع الـ mass assignment:
- `role` (في `register`)
- `status` (في `LabResult`)
- `patient`, `doctor`, `orderedBy`, `id`

### 6.3 Query Params
- القوائم كلها: `?page=1&limit=10&sort=-date`
- `/me/lab-results` و`/patients/:id/lab-results`: `?status=normal|high|low`
- `/me/medications` و`/patients/:id/medications`: `?isActive=true|false`
- `/doctor/patients`: `?search=<جزء من الاسم>`
- `/admin/users`: `?role=patient|doctor|admin`
- `/admin/audit-logs`: `?user=<id>&patient=<id>&from=<ISO>&to=<ISO>`
- `/fhir/Observation` و`/fhir/MedicationRequest`: `?patient=<Patient id>` (إجباري)

---

## 7. أمثلة الردود الحقيقية (Response Examples)

> يتم ملء هذا القسم بأمثلة حقيقية من Postman / الاختبارات فور بناء وتجربة كل endpoint (حسب قاعدة المهمة 01).

- `GET /api/v1/health`:
  ```json
  { "status": "success", "data": { "ok": true } }
  ```

## Doctor pages: additions

All routes below require the `doctor` role and only touch records of the doctor's own patients.

| Method | Path | Notes |
|---|---|---|
| GET | `/doctor/notes` | All notes across the doctor's patients (`patient` is populated with `user.name`). |
| GET | `/doctor/medications` | All prescriptions across the doctor's patients. |
| GET | `/doctor/lab-results` | All lab results across the doctor's patients. |
| PATCH | `/notes/:id` | Body: any of `title`, `text`, `date`. |
| DELETE | `/notes/:id` | Returns `{ status: "success", data: null }`. |
| DELETE | `/medications/:id` | Same response. |
| PATCH | `/lab-results/:id` | Same body as create, all fields optional. |
| DELETE | `/lab-results/:id` | Same response. |

Field changes:

- Notes: new optional `title` and `date` (defaults to now). `text` stays required.
- Medications: new optional `duration`; `PATCH` also accepts `name` and `startDate`; `POST` accepts `isActive`.
- Lab results: `state` (`completed` | `pending`, default `completed`). `value`, `unit`, `referenceMin`, `referenceMax` are now optional.
  - With `value` + `referenceMin` + `referenceMax`, the server computes `status` (a manually sent status is ignored).
  - Otherwise send `valueText` and a manual `status` (`normal` | `high` | `low`).
  - `state: "pending"` stores `status: "pending"` and needs neither.


### Doctor appointments list (frontend integration)

| Method | Path | Permission | Description |
|---|---|---|---|
| GET | `/api/v1/doctor/appointments` | D | Lists appointments created for the authenticated doctor and only for patients linked to that doctor. Supports `status`, pagination, and date sorting. The patient reference is populated with `user.name` and `user.email`. |

The administrator API intentionally does not expose appointment or other clinical records. Notifications, messages, AI assistant, and global settings do not currently have backend endpoints/models and remain frontend-only until their API contracts are defined.


## Frontend integration additions

- `PATCH /me/profile` accepts optional `name`, `email`, `phone`, `dateOfBirth`, `gender`, and `bloodType`.
- `POST /me/appointments` accepts `{ doctor, date, reason }`. The server only accepts active doctors already assigned to the authenticated patient's record; the server sets `patient` and `status`.
- Frontend assistant requests use the same API base URL as the Express backend (`VITE_API_URL`). `VITE_ASSISTANT_API_URL` is no longer required.
- Notifications and conversations are loaded and mutated through `/notifications` and `/messages/conversations` endpoints.


## Doctor availability and patient booking

- `PATCH /doctor/profile` accepts `weeklyAvailability` (weekday 0=Sunday through 6=Saturday, with named clinic periods and `HH:mm` start/end times in the doctor's clinic timezone) and `appointmentDuration` (10–120 minutes) and optional `clinicTimeZone` (defaults to `Africa/Cairo`).
- `GET /me/doctors/available-slots?doctor={doctorId}&date=YYYY-MM-DD` returns only future, unbooked slots grouped by the doctor's configured periods.
- `POST /me/appointments` accepts only an exact generated slot. The API rejects times outside the doctor's schedule and prevents duplicate active bookings. Cancelled appointments release their slot.
