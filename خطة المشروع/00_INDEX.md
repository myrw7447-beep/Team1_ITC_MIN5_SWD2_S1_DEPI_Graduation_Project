# فهرس المهام — EHR Patient Portal (شغل فرد)

كل ملف هنا = مهمة واحدة فيها: **الهدف، المتطلبات، التفاصيل وطريقة التنفيذ، وشرط الانتهاء (Done)**.
الملفات مبنية على الخطة الأصلية (PDF) وعلى القرارات اللي اتحسمت في الـ Design Doc.

## الترتيب والاعتماديات

| # | الملف | الأيام (تقريبي) | يعتمد على | بيخلص لما |
|---|---|---|---|---|
| 01 | 01_contract-updates.md | 1 | — | العقد اتحدّث وفيه كل الـ bodies |
| 02 | 02_project-setup.md | 1–2 | 01 | `/api/v1/health` شغال ومرفوع |
| 03 | 03_auth.md | 3–6 | 02 | register / login / me شغالين |
| 04 | 04_access-control-and-audit.md | 7–8 | 03 | الفحص والـ audit شغالين |
| 05 | 05_note-template.md | 9–10 | 04 | الـ Notes كاملة (القالب) |
| 06 | 06_lab-results.md | 11–12 | 05 | التحاليل بالـ status |
| 07 | 07_medications-appointments.md | 13–14 | 05 | الأدوية والمواعيد |
| 08 | 08_patient-and-doctor-endpoints.md | 14–15 | 06, 07 | `/me/*` و`/doctor/patients` |
| 09 | 09_admin.md | 16–18 | 04 | إدارة المستخدمين والـ audit logs |
| 10 | 10_seed.md | 12 (ابدأه بدري) وبعدين تحدّثه | 06 | حسابات الديمو جاهزة |
| 11 | 11_tests.md | 19–20 | 04–09 | 8–10 اختبارات بتعدّي |
| 12 | 12_fhir.md | 20–21 | 06, 07 | 3 endpoints شغالين |
| 13 | 13_swagger-docker.md | 22–24 | الكل | `docker compose up` يشغّل كل حاجة |
| 14 | 14_deployment.md | ابدأه يوم 2، وخلّصه 18–22 | 02 | السيرفر المرفوع شغال بالـ seed |
| 15 | 15_frontend.md | 12–24 | 03 وما بعده | الصفحات الأساسية مربوطة بالـ API |
| 16 | 16_freeze-and-discussion.md | 25–27 | الكل | تجربة كاملة وأسئلة المناقشة |

## قرارات اتحسمت (مرجع سريع)
- Monolith منظم (routes / controllers / models / middleware) على Node + Express + MongoDB (Mongoose).
- JWT في `Authorization: Bearer` والسر في `.env`، وbcrypt للباسورد، ورسالة login عامة.
- كل `:id` في `/patients/:id` وكل حقل `patient` هو **Patient id** مش User id.
- `checkPatientAccess(getPatientId)` واحد بيشتغل على كل route فيه patient، والأدمن ملوش وصول للمحتوى الطبي.
- في `PATCH /medications/:id` و`/appointments/:id` الـ patient بيتجاب من المستند الأول، وأي دكتور من أطباء المريض يقدر يعدّل.
- الـ Audit Log تلقائي في middleware.
- Zod للـ validation (schema + middleware `validate`).
- رد الـ FHIR خام للنجاح، وjSend للأخطاء.
- الربط بين الدكتور والمريض بيتم من الأدمن (أو الـ seed) بس.

## قواعد الشغل
1. مهمة واحدة في المرة، ومتبدأش اللي بعدها قبل شرط الانتهاء.
2. بعد كل endpoint: جرّبه في Postman واحفظ مثال الرد الحقيقي (الفرونت هيتغذى عليه).
3. فرع Git لكل مهمة، و`main` دايمًا شغال ومرفوع.
4. أي تغيير في شكل الرد يتعدّل في العقد الأول.

## لو الوقت ضاق
**اقطع الأول**: عمق Swagger، وجمال صفحة FHIR، وتفاصيل الـ Notes والمواعيد.
**ما تقطعش**: Auth، `checkPatientAccess`، الـ Audit Log، الـ seed، واختبارات الصلاحيات.
