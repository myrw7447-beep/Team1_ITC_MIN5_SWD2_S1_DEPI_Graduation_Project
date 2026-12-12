import { useLanguage } from "../../context/LanguageContext.jsx";
import ApiResourcePage from "../../components/ApiResourcePage.jsx";

export default function Page() {
  const { lang } = useLanguage();
  return <ApiResourcePage
    lang={lang}
    title={lang === "ar" ? "المواعيد" : "Appointments"}
    subtitle={lang === "ar" ? "بيانات مباشرة من قاعدة بيانات شفا" : "Live records from SHIFA database"}
    endpoint="/me/appointments"
    dataKey="appointments"
    columns={[{"key": "doctor.name", "ar": "الطبيب", "en": "Doctor"}, {"key": "date", "ar": "التاريخ", "en": "Date"}, {"key": "reason", "ar": "السبب", "en": "Reason"}, {"key": "status", "ar": "الحالة", "en": "Status"}]}
    searchFields={["doctor.name", "date", "reason", "status"]}
    query=""
  />;
}
