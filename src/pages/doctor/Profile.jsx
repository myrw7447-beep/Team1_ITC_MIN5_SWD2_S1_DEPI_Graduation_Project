import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function Profile() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [weeklyAvailability, setWeeklyAvailability] = useState([]);
  const [appointmentDuration, setAppointmentDuration] = useState(30);
  const days = isArabic ? ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"] : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    let active = true;
    api.get("/doctor/profile").then(({ data }) => { if (active) { setForm(data.user || {}); setWeeklyAvailability(data.user?.weeklyAvailability || []); setAppointmentDuration(data.user?.appointmentDuration || 30); } })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const payload = { ...form, experience: Number(form.experience || 0), weeklyAvailability, appointmentDuration: Number(appointmentDuration) };
      const { data } = await api.patch("/doctor/profile", payload);
      setForm(data.user || payload);
      setMessage(isArabic ? "تم حفظ الملف المهني." : "Professional profile saved.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <p className="p-4">{isArabic ? "جارٍ تحميل الملف..." : "Loading profile..."}</p>;
  const updateDay = (day, enabled) => setWeeklyAvailability((current) => {
    const rest = current.filter((item) => item.dayOfWeek !== day);
    if (!enabled) return rest;
    return [...rest, { dayOfWeek: day, periods: [{ name: "morning", start: "09:00", end: "12:00" }, { name: "evening", start: "16:00", end: "20:00" }] }].sort((a,b) => a.dayOfWeek-b.dayOfWeek);
  });
  const updatePeriod = (day, index, field, value) => setWeeklyAvailability((current) => current.map((item) => item.dayOfWeek === day ? { ...item, periods: item.periods.map((period, i) => i === index ? { ...period, [field]: value } : period) } : item));
  const fields = [["name", isArabic ? "الاسم" : "Name"], ["email", isArabic ? "البريد الإلكتروني" : "Email"], ["phone", isArabic ? "الهاتف" : "Phone"], ["specialty", isArabic ? "التخصص" : "Specialty"], ["experience", isArabic ? "سنوات الخبرة" : "Years of experience"], ["address", isArabic ? "العنوان" : "Address"]];
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "الملف المهني" : "Professional Profile"} subtitle={isArabic ? "تعديل بياناتك المهنية المحفوظة على الخادم" : "Update your professional details on the server"} />
    <form className="card-box p-3 p-md-4" onSubmit={save} style={{ maxWidth: 820 }}>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      <div className="row g-3">
        {fields.map(([name, label]) => <div className="col-md-6" key={name}><label className="form-label">{label}</label><input className="form-control" name={name} value={form[name] ?? ""} onChange={change} type={name === "experience" ? "number" : "text"} /></div>)}
        <div className="col-12"><label className="form-label">{isArabic ? "نبذة مهنية" : "Professional Bio"}</label><textarea className="form-control" name="bio" rows="4" value={form.bio || ""} onChange={change} /></div>
      </div>
      <hr className="my-4" />
      <h5>{isArabic ? "جدول العيادة والمواعيد" : "Clinic availability"}</h5>
      <p className="text-muted small">{isArabic ? "حدد أيام العمل والفترات التي تستقبل فيها المرضى. لن يظهر للمرضى إلا الوقت المتاح داخل هذه الفترات." : "Set your working days and clinic periods. Patients will only see free slots within these periods."}</p>
      <div className="row g-3 mb-3">
        <div className="col-md-5"><label className="form-label">{isArabic ? "مدة الكشف بالدقائق" : "Appointment duration (minutes)"}</label><select className="form-select" value={appointmentDuration} onChange={(e) => setAppointmentDuration(Number(e.target.value))}><option value={15}>15</option><option value={20}>20</option><option value={30}>30</option><option value={45}>45</option><option value={60}>60</option></select></div>
      </div>
      <div className="d-grid gap-3">
        {days.map((day, dayIndex) => {
          const config = weeklyAvailability.find((item) => item.dayOfWeek === dayIndex);
          return <div className="border rounded p-3" key={dayIndex}>
            <div className="form-check mb-2"><input className="form-check-input" type="checkbox" id={`workday-${dayIndex}`} checked={!!config} onChange={(e) => updateDay(dayIndex, e.target.checked)} /><label className="form-check-label fw-semibold" htmlFor={`workday-${dayIndex}`}>{day}</label></div>
            {config && <div className="row g-2">
              {config.periods.map((period, index) => <div className="col-md-6" key={period.name}>
                <div className="small fw-semibold mb-1">{period.name === "morning" ? (isArabic ? "صباحًا" : "Morning") : (isArabic ? "مساءً" : "Evening")}</div>
                <div className="d-flex align-items-center gap-2"><input aria-label="Start time" className="form-control" type="time" value={period.start} onChange={(e) => updatePeriod(dayIndex, index, "start", e.target.value)} /><span>—</span><input aria-label="End time" className="form-control" type="time" value={period.end} onChange={(e) => updatePeriod(dayIndex, index, "end", e.target.value)} /></div>
              </div>)}
            </div>}
          </div>;
        })}
      </div>
      <button className="btn btn-primary mt-3" disabled={saving}>{saving ? (isArabic ? "جارٍ الحفظ..." : "Saving...") : (isArabic ? "حفظ" : "Save")}</button>
    </form>
  </div>;
}
