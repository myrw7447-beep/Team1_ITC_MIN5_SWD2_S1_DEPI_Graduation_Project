import { useLanguage } from "../../context/LanguageContext.jsx";
import DoctorRecordsPage from "../../components/DoctorRecordsPage.jsx";

export default function Page() {
  const { lang } = useLanguage();
  return <DoctorRecordsPage type="medications" lang={lang} />;
}
