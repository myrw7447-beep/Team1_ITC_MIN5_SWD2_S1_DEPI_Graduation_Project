import { useLanguage } from "../../context/LanguageContext.jsx";
import ApiResourcePage from "../../components/ApiResourcePage.jsx";

export default function Page() {
  const { lang } = useLanguage();
  return <ApiResourcePage
    lang={lang}
    title={lang === "ar" ? "المرضى" : "Patients"}
    subtitle={lang === "ar" ? "بيانات مباشرة من قاعدة بيانات شفا" : "Live records from SHIFA database"}
    endpoint="/doctor/patients"
    dataKey="patients"
    columns={[{"key": "user.name", "ar": "اسم المريض", "en": "Patient"}, {"key": "user.email", "ar": "البريد الإلكتروني", "en": "Email"}, {"key": "gender", "ar": "النوع", "en": "Gender"}, {"key": "dateOfBirth", "ar": "تاريخ الميلاد", "en": "Date of birth"}, {"key": "bloodType", "ar": "فصيلة الدم", "en": "Blood type"}, {"key": "user.isActive", "ar": "الحساب نشط", "en": "Account active"}]}
    searchFields={["user.name", "user.email"]}
    query=""
  />;
}
