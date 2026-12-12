import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function DoctorHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [data, setData] = useState({ appointments: [], patients: [], labs: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/doctor/appointments?limit=100"), api.get("/doctor/patients?limit=100"), api.get("/doctor/lab-results?limit=100")])
      .then(([a, p, l]) => {
        if (active) setData({
          appointments: a.data?.appointments || [],
          patients: p.data?.patients || [],
          labs: l.data?.labResults || [],
        });
      }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const today = new Date().toDateString();
  const todayAppointments = data.appointments.filter((item) => new Date(item.date).toDateString() === today);
  const cards = [
    [isArabic ? "مواعيد اليوم" : "Today's Appointments", todayAppointments.length],
    [isArabic ? "إجمالي المرضى" : "My Patients", data.patients.length],
    [isArabic ? "التحاليل المسجلة" : "Lab Results", data.labs.length],
    [isArabic ? "مواعيد مجدولة" : "Scheduled", data.appointments.filter((a) => a.status === "scheduled").length],
  ];
  return <div>
    <PageHeader title={isArabic ? "الرئيسية" : "Dashboard"} subtitle={isArabic ? "ملخص مباشر من بيانات مرضاك" : "Live overview of your patient records"} />
    {loading && <p>{isArabic ? "جارٍ تحميل بيانات لوحة التحكم..." : "Loading dashboard data..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4">{cards.map(([label, value]) => <div className="col-6 col-xl-3" key={label}><div className="card-box p-3"><div className="text-secondary">{label}</div><h3 className="mt-2">{value}</h3></div></div>)}</div>
    <div className="card-box p-3">
      <div className="d-flex justify-content-between align-items-center mb-3"><h5 className="mb-0">{isArabic ? "مواعيد اليوم" : "Today's Appointments"}</h5><Link to="/doctor/appointments">{isArabic ? "عرض الكل" : "View all"}</Link></div>
      {todayAppointments.length ? todayAppointments.map((a) => <div className="border-bottom py-2" key={a.id || a._id}><strong>{a.patient?.user?.name || "—"}</strong><span className="ms-3">{new Date(a.date).toLocaleTimeString(isArabic ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span><span className="ms-3 text-secondary">{a.reason}</span></div>) : <p className="text-secondary mb-0">{isArabic ? "لا توجد مواعيد اليوم مسجلة." : "No appointments recorded for today."}</p>}
    </div>
  </div>;
}
