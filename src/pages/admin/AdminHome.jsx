import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function AdminHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/admin/statistics")
      .then(({ data }) => { if (active) setStats(data.statistics); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cards = [
    ["totalUsers", isArabic ? "إجمالي المستخدمين" : "Total Users", "bi-people"],
    ["doctors", isArabic ? "الأطباء" : "Doctors", "bi-person-heart"],
    ["patients", isArabic ? "المرضى" : "Patients", "bi-person"],
    ["pendingAppointments", isArabic ? "المواعيد المجدولة" : "Scheduled Appointments", "bi-calendar-check"],
    ["completedAppointments", isArabic ? "المواعيد المكتملة" : "Completed Appointments", "bi-check-circle"],
    ["newUsersThisWeek", isArabic ? "مستخدمون جدد هذا الأسبوع" : "New Users This Week", "bi-person-plus"],
  ];

  return <div>
    <PageHeader title={isArabic ? "الرئيسية" : "Dashboard"} subtitle={isArabic ? "نظرة عامة مباشرة من النظام" : "Live system overview"} />
    {loading && <p className="text-secondary">{isArabic ? "جارٍ تحميل الإحصائيات..." : "Loading statistics..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {stats && <div className="row g-3 mb-4">
      {cards.map(([key, title, icon]) => <div className="col-12 col-sm-6 col-xl-4" key={key}>
        <div className="card-box p-3 h-100">
          <div className="d-flex justify-content-between"><span className="text-secondary">{title}</span><i className={`bi ${icon} fs-4 text-primary`} /></div>
          <h3 className="mt-3 mb-0">{stats[key] ?? 0}</h3>
        </div>
      </div>)}
    </div>}
    <div className="d-flex flex-wrap gap-2">
      <Link className="btn btn-outline-primary" to="/admin/users">{isArabic ? "إدارة المستخدمين" : "Manage Users"}</Link>
      <Link className="btn btn-outline-primary" to="/admin/activity">{isArabic ? "سجل النشاط" : "Audit Log"}</Link>
    </div>
  </div>;
}
