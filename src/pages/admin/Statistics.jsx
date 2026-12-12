import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useAdminStatistics } from "./useAdminStatistics.js";

export default function Statistics() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const { statistics, loading, error } = useAdminStatistics();
  const cards = [
    ["totalUsers", isArabic ? "إجمالي المستخدمين" : "Total Users"],
    ["activeUsers", isArabic ? "المستخدمون النشطون" : "Active Users"],
    ["doctors", isArabic ? "الأطباء" : "Doctors"],
    ["patients", isArabic ? "المرضى" : "Patients"],
    ["completedAppointments", isArabic ? "المواعيد المكتملة" : "Completed Appointments"],
    ["pendingAppointments", isArabic ? "المواعيد المجدولة" : "Scheduled Appointments"],
    ["appointmentsToday", isArabic ? "مواعيد اليوم" : "Appointments Today"],
    ["newUsersThisWeek", isArabic ? "مستخدمون جدد هذا الأسبوع" : "New Users This Week"],
  ];
  return <div>
    <PageHeader title={isArabic ? "الإحصائيات" : "Statistics"} subtitle={isArabic ? "مؤشرات مباشرة من قاعدة البيانات" : "Live metrics from the database"} />
    {loading && <p>{isArabic ? "جارٍ تحميل الإحصائيات..." : "Loading statistics..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {statistics && <div className="row g-3">
      {cards.map(([key, label]) => <div className="col-12 col-sm-6 col-xl-3" key={key}><div className="card-box p-3 h-100"><div className="text-secondary">{label}</div><h3 className="mt-2 mb-0">{statistics[key] ?? 0}</h3></div></div>)}
    </div>}
  </div>;
}
