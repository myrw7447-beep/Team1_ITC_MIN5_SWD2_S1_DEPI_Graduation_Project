import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

const PERIOD_LABELS = { morning: ["الفترة الصباحية", "Morning"], afternoon: ["فترة الظهر", "Afternoon"], evening: ["الفترة المسائية", "Evening"] };

export default function BookAppointment() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [periods, setPeriods] = useState([]);
  const [slot, setSlot] = useState("");
  const [clinicTimeZone, setClinicTimeZone] = useState("Africa/Cairo");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    api.get("/me/profile").then(({ data }) => { if (active) setDoctors(data.patient?.doctors || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!doctor || !date) { setPeriods([]); setSlot(""); return; }
    let active = true;
    setSlotsLoading(true); setError(""); setSlot("");
    api.get(`/me/doctors/available-slots?doctor=${encodeURIComponent(doctor)}&date=${encodeURIComponent(date)}`)
      .then(({ data }) => { if (active) { setPeriods(data.periods || []); setClinicTimeZone(data.timeZone || "Africa/Cairo"); } })
      .catch((err) => { if (active) { setPeriods([]); setError(err.message); } })
      .finally(() => { if (active) setSlotsLoading(false); });
    return () => { active = false; };
  }, [doctor, date]);

  const minDate = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!slot) { setError(isArabic ? "اختر موعدًا متاحًا أولًا." : "Choose an available time slot first."); return; }
    setSaving(true); setError("");
    try {
      await api.post("/me/appointments", { doctor, date: slot, reason });
      setSuccess(true);
      setTimeout(() => navigate("/patient/appointments"), 900);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "حجز موعد" : "Book an Appointment"} subtitle={isArabic ? "اختر من الأوقات المتاحة فعليًا لدى طبيبك" : "Choose from your doctor's actual available time slots"} />
    <div className="card-box p-3 p-md-4" style={{ maxWidth: 760 }}>
      {loading ? <p>{isArabic ? "جارٍ تحميل الأطباء..." : "Loading your doctors..."}</p> : doctors.length === 0 ? <div className="alert alert-warning">{isArabic ? "لا يوجد طبيب مرتبط بملفك حاليًا. تواصل مع إدارة النظام لإسناد طبيب أولًا." : "No doctor is assigned to your record. Contact the administrator first."}</div> : (
        <form onSubmit={submit} className="d-grid gap-3">
          <label className="form-label">{isArabic ? "الطبيب" : "Doctor"}
            <select className="form-select mt-1" value={doctor} onChange={(e) => setDoctor(e.target.value)} required>
              <option value="">{isArabic ? "اختر الطبيب" : "Select a doctor"}</option>
              {doctors.map((item) => <option key={item.id || item._id} value={item.id || item._id}>{item.name}{item.specialty ? ` — ${item.specialty}` : ""}</option>)}
            </select>
          </label>
          <label className="form-label">{isArabic ? "تاريخ الزيارة" : "Appointment date"}
            <input className="form-control mt-1" type="date" value={date} min={minDate} onChange={(e) => setDate(e.target.value)} required />
          </label>
          {doctor && date && <section>
            <div className="d-flex align-items-center justify-content-between mb-2"><strong>{isArabic ? "الأوقات المتاحة" : "Available time slots"}</strong>{slotsLoading && <span className="text-muted small">{isArabic ? "جارٍ التحميل..." : "Loading..."}</span>}</div>
            {!slotsLoading && periods.length === 0 && <div className="alert alert-info">{isArabic ? "لا توجد مواعيد متاحة في هذا اليوم. جرّب تاريخًا آخر." : "No available appointments on this date. Try another day."}</div>}
            <div className="d-grid gap-3">
              {periods.map((period) => <div className="border rounded p-3" key={period.name}>
                <div className="fw-semibold mb-2">{(PERIOD_LABELS[period.name] || [period.name, period.name])[isArabic ? 0 : 1]}</div>
                <div className="d-flex flex-wrap gap-2">
                  {period.slots.map((value) => <button key={value} type="button" onClick={() => setSlot(value)} className={`btn btn-sm ${slot === value ? "btn-primary" : "btn-outline-primary"}`}>
                    {new Date(value).toLocaleTimeString(isArabic ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: clinicTimeZone })}
                  </button>)}
                </div>
              </div>)}
            </div>
            {slot && <div className="small text-success mt-2">{isArabic ? "الموعد المختار: " : "Selected slot: "}{new Date(slot).toLocaleString(isArabic ? "ar-EG" : "en-US", { timeZone: clinicTimeZone })}</div>}
          </section>}
          <label className="form-label">{isArabic ? "سبب الزيارة" : "Reason for visit"}
            <textarea className="form-control mt-1" rows="3" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} required />
          </label>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{isArabic ? "تم حجز الموعد بنجاح." : "Appointment booked successfully."}</div>}
          <button className="btn btn-primary" disabled={saving || success || !slot || slotsLoading}>{saving ? (isArabic ? "جارٍ الحجز..." : "Booking...") : (isArabic ? "تأكيد حجز الموعد" : "Confirm Appointment")}</button>
        </form>
      )}
      {error && doctors.length === 0 && <div className="alert alert-danger mt-3">{error}</div>}
    </div>
  </div>;
}
