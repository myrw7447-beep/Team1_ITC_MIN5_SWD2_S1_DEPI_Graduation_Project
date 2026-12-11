# المهمة 14 — الرفع (Deployment)

## الهدف
الباك اند مرفوع من بدري، والفرونت بيكلمه، والـ env متظبطة، وـ CORS يسمح بدومين الفرونت.

## التفاصيل وطريقة التنفيذ

### 1) الداتابيز
- اعمل cluster مجاني على **MongoDB Atlas**، ومستخدم للداتابيز، واسمح بالـ IP (للتجربة `0.0.0.0/0`، وبعدين شدّده لو أمكن).
- خد الـ connection string.

### 2) السيرفر (Render أو Railway)
- اربط الـ repo (فرع `main`).
- Build: `npm install` — Start: `node server.js`.
- متغيرات البيئة:
```
NODE_ENV=production
MONGO_URI=<Atlas connection string>
JWT_SECRET=<نص طويل عشوائي>
JWT_EXPIRES_IN=7d
FRONTEND_URL=<دومين الفرونت المرفوع بالظبط، من غير / في الآخر>
```
- (`PORT` بتديه المنصة تلقائيًا، و`server.js` بيقراه.)

### 3) نقط لازم تتأكد منها
- `app.set('trust proxy', 1)` موجود، عشان `ip` والـ rate limit يشتغلوا صح.
- الـ `cors` بيسمح بـ `FRONTEND_URL` بس (ولو الفرونت لسه ما اترفعش، حط `http://localhost:5173` مؤقتًا).
- الباسوردات والأسرار مش في الـ repo (`.env` في `.gitignore`).
- الـ free tier بينام بعد فترة، فأول طلب بيبقى بطيء. افتح الـ health قبل الديمو بدقايق.

### 4) الـ seed على المرفوع
من الـ shell بتاع المنصة (أو من جهازك بعد ما تحط `MONGO_URI` بتاع Atlas):
```bash
NODE_ENV=production npm run seed -- --force
```

### 5) الفرونت
حط عنوان الباك اند المرفوع في متغير بيئة الفرونت (`VITE_API_URL` مثلًا)، واختبر login من الدومين المرفوع.

## شرط الانتهاء (Done)
- `https://<your-api>/api/v1/health` بيرد.
- login من الفرونت المرفوع بيشتغل من غير خطأ CORS.
- حسابات الديمو شغالة على المرفوع.
