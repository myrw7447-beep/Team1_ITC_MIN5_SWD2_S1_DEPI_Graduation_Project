import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function Profile() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [profile, setProfile] = useState({});
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/me/profile").then(({ data }) => {
      if (!active) return;
      const patient = data.patient || {};
      const next = {
        name: patient.user?.name || "",
        email: patient.user?.email || "",
        phone: patient.user?.phone || "",
        dateOfBirth: patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().slice(0,10) : "",
        gender: patient.gender || "unknown",
        bloodType: patient.bloodType || "",
      };
      setProfile(patient); setForm(next);
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const payload = { ...form };
      if (!payload.dateOfBirth) delete payload.dateOfBirth;
      const { data } = await api.patch("/me/profile", payload);
      setProfile(data.patient);
      setMessage(isArabic ? "تم تحديث الملف الشخصي." : "Profile updated successfully.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="container py-4">{isArabic ? "جارٍ تحميل الملف..." : "Loading profile..."}</div>;
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "الملف الشخصي" : "My Profile"} subtitle={isArabic ? "بياناتك الشخصية والطبية المحفوظة في النظام" : "Your personal and medical information stored in SHIFA"} />
    <form className="card-box p-3 p-md-4" style={{ maxWidth: 760 }} onSubmit={save}>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      <div className="row g-3">
        {[
          ["name", isArabic ? "الاسم" : "Name", "text"],
          ["email", isArabic ? "البريد الإلكتروني" : "Email", "email"],
          ["phone", isArabic ? "الهاتف" : "Phone", "tel"],
          ["dateOfBirth", isArabic ? "تاريخ الميلاد" : "Date of birth", "date"],
          ["bloodType", isArabic ? "فصيلة الدم" : "Blood type", "text"],
        ].map(([name, label, type]) => <div className="col-md-6" key={name}>
          <label className="form-label">{label}</label>
          <input className="form-control" name={name} type={type} value={form[name] || ""} onChange={change} />
        </div>)}
        <div className="col-md-6">
          <label className="form-label">{isArabic ? "النوع" : "Gender"}</label>
          <select className="form-select" name="gender" value={form.gender || "unknown"} onChange={change}>
            <option value="unknown">{isArabic ? "غير محدد" : "Unknown"}</option>
            <option value="male">{isArabic ? "ذكر" : "Male"}</option>
            <option value="female">{isArabic ? "أنثى" : "Female"}</option>
            <option value="other">{isArabic ? "آخر" : "Other"}</option>
          </select>
        </div>
      </div>
      <button className="btn btn-primary mt-4" disabled={saving}>{saving ? (isArabic ? "جارٍ الحفظ..." : "Saving...") : (isArabic ? "حفظ التعديلات" : "Save Changes")}</button>
    </form>
  </div>;
}
