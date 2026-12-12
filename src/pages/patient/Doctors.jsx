import { useLanguage } from "../../context/LanguageContext.jsx";
import ApiResourcePage from "../../components/ApiResourcePage.jsx";

export default function Doctors() {
  const { lang } = useLanguage();
  return <ApiResourcePage
    lang={lang}
    title={lang === "ar" ? "أطبائي" : "My Doctors"}
    subtitle={lang === "ar" ? "الأطباء المرتبطون بملفك الطبي" : "Doctors assigned to your medical record"}
    endpoint="/me/profile"
    dataKey="patient.doctors"
    columns={[
      { key: "name", ar: "اسم الطبيب", en: "Doctor" },
      { key: "specialty", ar: "التخصص", en: "Specialty" },
      { key: "email", ar: "البريد الإلكتروني", en: "Email" },
      { key: "phone", ar: "الهاتف", en: "Phone" }
    ]}
  />;
}
