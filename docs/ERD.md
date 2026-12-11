# Entity Relationship Diagram (ERD) & Database Design — EHR Patient Portal

هذا المستند يوثّق تصميم قاعدة البيانات (**MongoDB / Mongoose**) لنظام **EHR Patient Portal** بناءً على خطة المشروع (`خطة المشروع/`).

---

## 1. مخطط العلاقات (Mermaid ERD)

```mermaid
erDiagram
    USER ||--o| PATIENT : "has profile (1:0..1)"
    USER }o--o{ PATIENT : "treats / assigned doctors (M:N)"
    PATIENT ||--o{ LAB_RESULT : "has lab results (1:N)"
    USER ||--o{ LAB_RESULT : "orderedBy doctor (1:N)"
    PATIENT ||--o{ MEDICATION : "has medications (1:N)"
    USER ||--o{ MEDICATION : "prescribed by doctor (1:N)"
    PATIENT ||--o{ APPOINTMENT : "has appointments (1:N)"
    USER ||--o{ APPOINTMENT : "with doctor (1:N)"
    PATIENT ||--o{ NOTE : "has clinical notes (1:N)"
    USER ||--o{ NOTE : "written by doctor (1:N)"
    USER ||--o{ AUDIT_LOG : "performed by user (1:N)"
    PATIENT ||--o{ AUDIT_LOG : "targets patient (0..1:N)"

    USER {
        ObjectId _id PK
        String name "required, trim"
        String email UK "required, unique, lowercase"
        String password "required, minlength 8, bcrypt, select:false"
        String role "enum: patient | doctor | admin, default: patient"
        Boolean isActive "default: true"
        Date passwordChangedAt "optional"
        Date createdAt "timestamp"
    }

    PATIENT {
        ObjectId _id PK
        ObjectId user FK,UK "ref: User, required, unique"
        Date dateOfBirth "optional"
        String gender "enum: male | female | other | unknown"
        String bloodType "optional (e.g. A+, O+, B-)"
        ObjectId[] doctors FK "ref: User[] (role: doctor)"
    }

    LAB_RESULT {
        ObjectId _id PK
        ObjectId patient FK "ref: Patient, required, indexed"
        ObjectId orderedBy FK "ref: User, required"
        String testName "required"
        Number value "required"
        String unit "required"
        Number referenceMin "required"
        Number referenceMax "required"
        String status "enum: normal | high | low, required"
        Date date "default: Date.now, indexed"
    }

    MEDICATION {
        ObjectId _id PK
        ObjectId patient FK "ref: Patient, required, indexed"
        ObjectId doctor FK "ref: User, required"
        String name "required"
        String dose "required"
        String frequency "required"
        Date startDate "default: Date.now"
        Date endDate "optional / nullable"
        Boolean isActive "default: true"
    }

    APPOINTMENT {
        ObjectId _id PK
        ObjectId patient FK "ref: Patient, required, indexed"
        ObjectId doctor FK "ref: User, required"
        Date date "required"
        String reason "required"
        String status "enum: scheduled | completed | cancelled, default: scheduled"
    }

    NOTE {
        ObjectId _id PK
        ObjectId patient FK "ref: Patient, required, indexed"
        ObjectId doctor FK "ref: User, required"
        String text "required, trim"
        Date createdAt "timestamp"
    }

    AUDIT_LOG {
        ObjectId _id PK
        ObjectId user FK "ref: User, required"
        String action "enum: READ | CREATE | UPDATE | DELETE, required"
        String resource "optional (e.g. LabResult, Note)"
        String resourceId "optional"
        ObjectId patient FK "ref: Patient, optional, indexed"
        String ip "optional"
        Date createdAt "timestamp, indexed"
    }
```

---

## 2. قواعد المعرّفات (ID Rules) — قاعدة أساسية في التصميم

لتفادي الخلط بين حساب الدخول والملف الطبي:
- **كل `:id` في `/patients/:id/...`** وكل حقل `patient` في (`LabResult`, `Medication`, `Appointment`, `Note`, `AuditLog`) يشير إلى **`Patient._id`**.
- كل من `Patient.user`، `Patient.doctors[]`، `LabResult.orderedBy`، `Medication.doctor`، `Appointment.doctor`، `Note.doctor`، و`AuditLog.user` يشير إلى **`User._id`**.
- جميع المستندات في ردود الـ API تُحوّل تلقائيًا عبر Mongoose plugin (`utils/toJSON.js`):
  - تحويل `_id` إلى `id` (String).
  - حذف `__v` (`versionKey: false`).
  - حذف `password` من أي استجابة JSON.

---

## 3. تفصيل المجموعات (Collections) والقيود والفهارس

### 3.1 `users` (`User`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | يُعرَض كـ `id` |
| `name` | String | `required`, `trim` | اسم المستخدم |
| `email` | String | `required`, `unique`, `lowercase`, `trim` | بريد الدخول (فهرس فريد) |
| `password` | String | `required`, `minlength: 8`, `select: false` | يُشفّر بـ `bcrypt` (cost 12) في `pre('save')` |
| `role` | String | `enum: ['patient', 'doctor', 'admin']`, `default: 'patient'` | الدور في النظام |
| `isActive` | Boolean | `default: true` | تعطيل الحساب يمنع تسجيل الدخول والوصول |
| `passwordChangedAt` | Date | اختياري | لإبطال الـ JWT الصادرة قبل تغيير الباسورد |
| `createdAt` | Date | تلقائي (`timestamps: { createdAt: true, updatedAt: false }`) | تاريخ الإنشاء |

### 3.2 `patients` (`Patient`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | المعرّف الطبي للمريض |
| `user` | ObjectId | `ref: 'User'`, `required`, `unique` | علاقة 1:1 مع حساب المريض |
| `dateOfBirth` | Date | اختياري | يُستخدم في `/me/profile` وFHIR `Patient.birthDate` |
| `gender` | String | `enum: ['male', 'female', 'other', 'unknown']` | متوافق مع معيار FHIR |
| `bloodType` | String | اختياري | مثل `A+`, `O+`, `B-` |
| `doctors` | `[ObjectId]` | `ref: 'User'`, `index: true` | قائمة أطباء المريض المصرّح لهم بالوصول |

### 3.3 `labresults` (`LabResult`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | — |
| `patient` | ObjectId | `ref: 'Patient'`, `required` | المريض صاحب التحليل |
| `testName` | String | `required` | اسم التحليل |
| `value` | Number | `required` | القيمة الرقمية |
| `unit` | String | `required` | وحدة القياس (مثل `g/dL`) |
| `referenceMin` | Number | `required` | الحد الأدنى الطبيعي |
| `referenceMax` | Number | `required` | الحد الأقصى الطبيعي |
| `status` | String | `enum: ['normal', 'high', 'low']`, `required` | يُحسب في الباك اند (`calcLabStatus`) ولا يُقبل من العميل |
| `date` | Date | `default: Date.now` | تاريخ التحليل |
| `orderedBy` | ObjectId | `ref: 'User'`, `required` | الدكتور الذي طلب/أضاف التحليل |

- **الفهرس (Index)**: `{ patient: 1, date: -1 }` لتسريع استرجاع تحاليل مريض مرتبة من الأحدث للأقدم.

### 3.4 `medications` (`Medication`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | — |
| `patient` | ObjectId | `ref: 'Patient'`, `required`, `index: true` | المريض |
| `doctor` | ObjectId | `ref: 'User'`, `required` | الدكتور الواصف للدواء |
| `name` | String | `required` | اسم الدواء |
| `dose` | String | `required` | الجرعة (مثل `500mg`) |
| `frequency` | String | `required` | التكرار (مثل `twice daily`) |
| `startDate` | Date | `default: Date.now` | تاريخ البدء |
| `endDate` | Date | اختياري / `null` | تاريخ الانتهاء |
| `isActive` | Boolean | `default: true` | حالة الدواء (`active` / `stopped` في FHIR) |

### 3.5 `appointments` (`Appointment`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | — |
| `patient` | ObjectId | `ref: 'Patient'`, `required`, `index: true` | المريض |
| `doctor` | ObjectId | `ref: 'User'`, `required` | الدكتور |
| `date` | Date | `required` | موعد الزيارة |
| `reason` | String | `required` | سبب الموعد |
| `status` | String | `enum: ['scheduled', 'completed', 'cancelled']`, `default: 'scheduled'` | حالة الموعد |

### 3.6 `notes` (`Note`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | — |
| `patient` | ObjectId | `ref: 'Patient'`, `required`, `index: true` | المريض |
| `doctor` | ObjectId | `ref: 'User'`, `required` | الدكتور كاتب الملاحظة |
| `text` | String | `required`, `trim` | نص الملاحظة الطبية |
| `createdAt` | Date | تلقائي (`timestamps: { createdAt: true, updatedAt: false }`) | تاريخ الإضافة |

### 3.7 `auditlogs` (`AuditLog`)
| الحقل | النوع | القيود / القيم الافتراضية | ملاحظات |
|---|---|---|---|
| `_id` | ObjectId | PK | — |
| `user` | ObjectId | `ref: 'User'`, `required` | المستخدم منفّذ العملية |
| `action` | String | `enum: ['READ', 'CREATE', 'UPDATE', 'DELETE']`, `required` | نوع العملية |
| `resource` | String | اختياري | اسم المورد (`Note`, `LabResult`, `FHIR Patient`, ...) |
| `resourceId` | String | اختياري | معرّف المستند المستهدف إن وُجد |
| `patient` | ObjectId | `ref: 'Patient'`, اختياري | المريض المعني بالعملية |
| `ip` | String | اختياري | عنوان IP للطلب |
| `createdAt` | Date | تلقائي (`timestamps: { createdAt: true, updatedAt: false }`) | توقيت الحدث |

- **الفهرس (Index)**: `{ patient: 1, createdAt: -1 }` لتسريع فلترة ومراجعة سجل المريض من الأحدث للأقدم.

---

## 4. ملخص العلاقات وقواعد الوصول (Access Rules)
- **User ↔ Patient (1:1)**: كل مستخدم بدور `patient` له سجل واحد في `Patient`.
- **Doctor Users ↔ Patient (M:N)**: المريض يرتبط بعدة أطباء عبر `Patient.doctors[]`، والربط يتم حصريًا عبر `admin` (أو الـ seed).
- **Patient → Medical Records (1:N)**: جميع السجلات الطبية (`LabResult`, `Medication`, `Appointment`, `Note`) مربوطة بـ `Patient._id` وتخضع لـ `checkPatientAccess`.
- **Admin**: يدير `User` وربط `Patient.doctors` ويطّلع على `AuditLog` فقط، وممنوع من الوصول للمحتوى الطبي.
