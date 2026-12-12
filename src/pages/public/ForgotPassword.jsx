import { Link } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout.jsx";
import doctorImg from "../../assets/images/auth/doctor-hero.jpg";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function ForgotPassword() {
  const { lang, t } = useLanguage();
  const isArabic = lang === "ar";
  return <AuthLayout image={doctorImg} position="center top">
    <h2 className="mb-1">{t("forgot.title")}</h2>
    <p className="text-secondary mb-4">{t("forgot.subtitle")}</p>
    <div className="alert alert-warning">
      {isArabic
        ? "خدمة استعادة كلمة المرور غير متاحة بعد؛ لا يوجد endpoint لإرسال رابط إعادة تعيين آمن في الـ Backend الحالي. لم نعد نعرض رسالة نجاح وهمية."
        : "Password recovery is not available yet. The current backend has no secure password-reset endpoint, so the page will not show a false success message."}
    </div>
    <p className="text-center mt-4 mb-0"><Link to="/roles">{t("forgot.back")}</Link></p>
  </AuthLayout>;
}
