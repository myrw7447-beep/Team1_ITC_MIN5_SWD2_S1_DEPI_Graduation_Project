# شفا SHIFA

منصة إدارة رعاية صحية بثلاث بوابات: المريض والطبيب والإدارة.

## التشغيل

```
npm install
npm run dev
```

## هيكل الفولدرات

```
src/
  components/    مكونات مشتركة (Sidebar, Topbar, StatCard, StatusBadge ...)
  context/       الثيم والـ auth
  layouts/       DashboardLayout
  routes/        patientRoutes / doctorRoutes / adminRoutes
  services/      api.js
  pages/
    public/      Landing, RoleSelect, Login
    patient/     صفحات المريض
    doctor/      صفحات الطبيب
    admin/       صفحات الإدارة
    shared/      الرسائل والمساعد الذكي
```

## توزيع الصفحات

- الصفحات العامة: Marwa
- pages/patient: الشخص التالت
- pages/doctor و pages/admin: الشخص الرابع
- pages/shared: أي حد فاضي

كل شخص بيعدل في فولدر صفحاته وملف الـ routes الخاص بدوره بس.
