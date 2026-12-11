# المهمة 15 — الفرونت (مريض ودكتور وأدمن وصفحة FHIR)

## الهدف
واجهة بسيطة وكاملة مربوطة بالـ API الحقيقي. الفرونت **بيعرض ويلوّن بس**، ومفيش منطق طبي فيه.

## المتطلبات
المهمة 03 على الأقل (الـ Auth)، وكل صفحة بتتبني بعد ما الـ endpoint بتاعها يشتغل.

## التفاصيل وطريقة التنفيذ

### 1) الأدوات (اقتراح مني، غيّره لو معاك غيره)
React + Vite، وReact Router، وAxios. لو بتولّد الكود بالـ AI، **غذّيه بأمثلة الردود الحقيقية من Postman** (مش بوصف كلام) وبملف العقد.

### 2) الهيكل
```
src/
├── services/      # api.js (axios + token) و authService و patientService ...
├── context/       # AuthContext (user + token)
├── routes/        # ProtectedRoute (بيفحص الدور)
├── pages/         # auth / patient / doctor / admin / fhir
└── components/
```

### 3) طبقة الـ API
```js
// services/api.js
import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL + '/api/v1' });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401) { localStorage.removeItem('token'); window.location = '/login'; }
  return Promise.reject(err);
});
export default api;
```
تذكّر شكل الردود: `res.data.data.labResults` للقوائم (مع `res.data.pagination`)، و`err.response.data.data.message` للأخطاء، و`/fhir/*` بترجع المورد مباشرة من غير `data`.

### 4) تلوين التحاليل (الـ status فقط)
```js
export const STATUS_COLOR = { normal: 'green', high: 'red', low: 'orange' };
```
من غير أي مقارنة بين `value` و`referenceMin/Max` في الفرونت.

### 5) الصفحات بالترتيب
1. **Auth**: login وregister، وحماية الصفحات بالدور، وتوجيه كل دور لصفحته بعد login.
2. **المريض**: التحاليل (جدول ملوّن + فلتر status + pagination)، والأدوية، والمواعيد، والبروفايل.
3. **الدكتور**: قائمة المرضى (بحث + pagination)، وملف المريض (تبويبات: تحاليل، أدوية، ملاحظات، مواعيد)، ونماذج الإضافة (تحليل ودواء وملاحظة وموعد).
4. **الأدمن**: المستخدمين (فلتر role، إنشاء، تعطيل)، وربط دكتور بمريض، وسجل الـ Audit (فلاتر).
5. **FHIR**: صفحة بتنادي الـ 3 endpoints وتعرض: بيانات المريض، وجدول Observation ملوّن من `interpretation` (L/H/N)، وقائمة MedicationRequest.

### 6) تفاصيل مهمة
- اعرض رسائل الأخطاء (403 "ممنوع"، و401 بتوديه لـ login).
- ما تخزنش بيانات طبية في `localStorage`، الـ token بس.
- معالجة حالات التحميل والقوائم الفاضية.
- متحطش أي إخفاء/إظهار للأزرار كبديل للأمان: الحماية الحقيقية في الباك اند، والفرونت للتجربة بس.

## شرط الانتهاء (Done)
- كل دور بيدخل بحسابه التجريبي ويشوف صفحاته بس.
- تحاليل المريض بتتلوّن حسب الـ status من الـ API.
- الدكتور بيضيف تحليل ودواء وملاحظة وموعد، والتغيير بيظهر.
- الأدمن بيشوف الـ audit log ويفلتره.
- صفحة FHIR بتعرض الـ 3 أنواع.
- كله شغال على الباك اند المرفوع.
