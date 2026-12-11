# حسابات الديمو (Demo Accounts) — بيانات وهمية للاختبار والعرض

> **تنبيه**: جميع البيانات والحسابات هنا وهمية بالكامل ولا تمثل أي مرضى حقيقيين.
> كلمة المرور الموحدة للديمو (أو حسب قيمة `SEED_PASSWORD` في `.env`): **`Demo@12345`**

---

## الحسابات المُنشأة عبر `npm run seed`

| الدور | الاسم | البريد الإلكتروني | الارتباطات والبيانات |
|---|---|---|---|
| **Admin** | Demo Admin | `admin@demo.com` | إدارة المستخدمين، ربط الأطباء، مراجعة `AuditLog` (ممنوع من المحتوى الطبي `403`) |
| **Doctor 1** | Dr. Omar Hassan | `doctor1@demo.com` | مربوط بـ **Sara Ali** و**Ahmed Mostafa** فقط (محاولته فتح **Mona Adel** ترجع `403`) |
| **Doctor 2** | Dr. Salma Nabil | `doctor2@demo.com` | مربوطة بـ **Mona Adel** فقط |
| **Patient 1** | Sara Ali | `patient1@demo.com` | تحاليل: Hemoglobin (`low`), Glucose (`normal`), LDL Cholesterol (`high`) + دواء + موعد + ملاحظة |
| **Patient 2** | Ahmed Mostafa | `patient2@demo.com` | تحاليل: Hemoglobin (`normal`), Creatinine (`high`) + دواء |
| **Patient 3** | Mona Adel | `patient3@demo.com` | تحليل: TSH (`low`) + دواء |

---

## تشغيل الـ Seed

```bash
cd backend
npm run seed
```

في بيئة الإنتاج (`NODE_ENV=production`):
```bash
NODE_ENV=production npm run seed -- --force
```

---

## سيناريو العرض المقترح للمناقشة (ابدأ بالـ 403)
1. **اختبار العزل (403)**: الدخول بحساب `doctor1@demo.com` ومحاولة فتح سجل المريضة الثالثة (`Mona Adel`) → `403 You do not have access to this patient`.
2. **الأدمن والمحتوى الطبي (403)**: الدخول بحساب `admin@demo.com` ومحاولة فتح تحاليل مريض → `403`، بينما يمكنه فتح `/admin/users` و`/admin/audit-logs`.
3. **بوابة المريض**: الدخول بحساب `patient1@demo.com` وعرض `/me/profile` و`/me/lab-results` (ظهور `low`, `normal`, `high` للتلوين) و`/me/medications` و`/me/appointments`.
4. **بوابة الدكتور**: الدخول بحساب `doctor1@demo.com` وعرض `/doctor/patients` وإضافة تحليل جديد (حساب `status` تلقائيًا في الباك اند) وملاحظة ودواء.
5. **سجل المراجعة (`AuditLog`)**: الدخول بحساب `admin@demo.com` ومشاهدة تسجيل كل عملية قراءة وإنشاء وتعديل تمت.
