import { useLanguage } from "../../context/LanguageContext.jsx";
import ApiResourcePage from "../../components/ApiResourcePage.jsx";

export default function Page() {
  const { lang } = useLanguage();
  return <ApiResourcePage
    lang={lang}
    title={lang === "ar" ? "نتائج التحاليل" : "Lab Results"}
    subtitle={lang === "ar" ? "بيانات مباشرة من قاعدة بيانات شفا" : "Live records from SHIFA database"}
    endpoint="/me/lab-results"
    dataKey="labResults"
    columns={[{"key": "testName", "ar": "اسم التحليل", "en": "Test"}, {"key": "valueText", "ar": "النتيجة", "en": "Result", "render": null}, {"key": "value", "ar": "القيمة", "en": "Value"}, {"key": "unit", "ar": "الوحدة", "en": "Unit"}, {"key": "status", "ar": "الحالة", "en": "Status"}, {"key": "date", "ar": "التاريخ", "en": "Date"}]}
    searchFields={["testName", "valueText", "value", "unit", "status", "date"]}
    query=""
  />;
}
