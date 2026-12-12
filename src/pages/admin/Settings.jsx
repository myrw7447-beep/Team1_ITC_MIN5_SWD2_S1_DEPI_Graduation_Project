import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function Settings() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  return <div>
    <PageHeader title={isArabic ? "إعدادات النظام" : "System Settings"} subtitle={isArabic ? "حالة واجهات إعدادات النظام" : "System configuration API status"} />
    <div className="alert alert-warning">
      {isArabic
        ? "إعدادات النظام العامة (التسجيل والصيانة والتذكيرات) لا يوجد لها API أو تخزين في قاعدة البيانات في النسخة الحالية. تم إيقاف مفاتيح التحكم التجريبية حتى لا تظهر تغييرات غير محفوظة."
        : "Global system settings (registration, maintenance mode and reminders) do not have a backend API or database persistence in this version. Demo toggles have been removed so the UI does not imply unsaved changes are active."}
    </div>
  </div>;
}
