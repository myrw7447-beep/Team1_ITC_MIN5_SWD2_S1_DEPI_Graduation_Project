import { useLanguage } from "../../context/LanguageContext.jsx";
import ApiResourcePage from "../../components/ApiResourcePage.jsx";

export default function Page() {
  const { lang } = useLanguage();
  return <ApiResourcePage
    lang={lang}
    title={lang === "ar" ? "الأدوية" : "Medications"}
    subtitle={lang === "ar" ? "بيانات مباشرة من قاعدة بيانات شفا" : "Live records from SHIFA database"}
    endpoint="/me/medications"
    dataKey="medications"
    columns={[{"key": "name", "ar": "الدواء", "en": "Medication"}, {"key": "dose", "ar": "الجرعة", "en": "Dose"}, {"key": "frequency", "ar": "التكرار", "en": "Frequency"}, {"key": "duration", "ar": "المدة", "en": "Duration"}, {"key": "startDate", "ar": "تاريخ البدء", "en": "Start date"}, {"key": "endDate", "ar": "تاريخ الانتهاء", "en": "End date"}, {"key": "isActive", "ar": "نشط", "en": "Active"}]}
    searchFields={["name", "dose", "frequency", "duration", "startDate", "endDate", "isActive"]}
    query=""
  />;
}
