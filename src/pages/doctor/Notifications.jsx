import { useLanguage } from "../../context/LanguageContext.jsx";
import NotificationsPage from "../../components/NotificationsPage.jsx";
export default function Notifications() {
  const { lang } = useLanguage();
  return <NotificationsPage lang={lang} />;
}
