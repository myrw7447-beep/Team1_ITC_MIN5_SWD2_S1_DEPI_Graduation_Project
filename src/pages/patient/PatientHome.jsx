import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function PatientHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [data, setData] = useState({ profile: null, labs: [], medications: [], appointments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/me/profile"), api.get("/me/lab-results?limit=100"), api.get("/me/medications?limit=100"), api.get("/me/appointments?limit=100")])
      .then(([profile, labs, meds, appts]) => {
        if (active) setData({
          profile: profile.data?.patient,
          labs: labs.data?.labResults || [],
          medications: meds.data?.medications || [],
          appointments: appts.data?.appointments || [],
        });
      }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cards = [
    [isArabic ? "نتائج التحاليل" : "Lab Results", data.labs.length, "bi-eyedropper"],
    [isArabic ? "الأدوية النشطة" : "Active Medications", data.medications.filter((m) => m.isActive).length, "bi-capsule"],
    [isArabic ? "المواعيد القادمة" : "Upcoming Appointments", data.appointments.filter((a) => a.status === "scheduled" && new Date(a.date) >= new Date()).length, "bi-calendar-check"],
    [isArabic ? "الأطباء المرتبطون" : "Assigned Doctors", data.profile?.doctors?.length || 0, "bi-person-heart"],
  ];
  return <div>
    <PageHeader title={isArabic ? `مرحبًا ${data.profile?.user?.name || ""}` : `Welcome ${data.profile?.user?.name || ""}`} subtitle={isArabic ? "ملخص سجلك الصحي من قاعدة البيانات" : "A live summary of your health record"} />
    {loading && <p>{isArabic ? "جارٍ تحميل بياناتك..." : "Loading your health data..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4">{cards.map(([label, value, icon]) => <div className="col-6 col-xl-3" key={label}><div className="card-box p-3 h-100"><div className="d-flex justify-content-between"><span className="text-secondary">{label}</span><i className={`bi ${icon} fs-4 text-primary`} /></div><h3 className="mt-3">{value}</h3></div></div>)}</div>
    <div className="card-box p-3">
      <div className="d-flex justify-content-between align-items-center mb-3"><h5 className="mb-0">{isArabic ? "آخر نتائج التحاليل" : "Recent Lab Results"}</h5><Link to="/patient/lab-results">{isArabic ? "عرض الكل" : "View all"}</Link></div>
      {data.labs.slice(0, 5).map((lab) => <div className="d-flex justify-content-between border-bottom py-2" key={lab.id || lab._id}><strong>{lab.testName}</strong><span>{lab.valueText || [lab.value, lab.unit].filter(Boolean).join(" ") || "—"}</span><span className="text-secondary">{lab.status}</span></div>)}
      {!loading && !data.labs.length && <p className="text-secondary mb-0">{isArabic ? "لا توجد تحاليل مسجلة بعد." : "No lab results recorded yet."}</p>}
    </div>
  </div>;
}
