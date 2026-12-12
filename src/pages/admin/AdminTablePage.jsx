import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../services/api.js";

const labels = {
  patients: { ar: "المرضى", en: "Patients", endpoint: "/admin/users?role=patient&limit=100", key: "users" },
  doctors: { ar: "الأطباء", en: "Doctors", endpoint: "/admin/users?role=doctor&limit=100", key: "users" },
  users: { ar: "المستخدمون والأدوار", en: "Users & Roles", endpoint: "/admin/users?limit=100", key: "users" },
  activity: { ar: "سجل النشاط", en: "Activity Log", endpoint: "/admin/audit-logs?limit=100", key: "auditLogs" },
};

export default function AdminTablePage({ page }) {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isArabic = lang === "ar";
  const [rows, setRows] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "doctor" });
  const [assignPatient, setAssignPatient] = useState(null);
  const [assignedDoctors, setAssignedDoctors] = useState([]);

  const config = labels[page] || null;
  const load = useCallback(async () => {
    if (!config) return;
    setLoading(true); setError("");
    try {
      const { data } = await api.get(config.endpoint);
      setRows(data[config.key] || []);
      if (page === "patients") {
        const doctorsResponse = await api.get("/admin/users?role=doctor&limit=100");
        setDoctors(doctorsResponse.data?.users || []);
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [config, page]);
  useEffect(() => { if (config) load(); }, [config, load]);

  const toggleActive = async (item) => {
    try { await api.patch(`/admin/users/${item.id || item._id}`, { isActive: !item.isActive }); await load(); }
    catch (err) { setError(err.message); }
  };
  const createUser = async (event) => {
    event.preventDefault(); setError("");
    try { await api.post("/admin/users", form); setForm({ name: "", email: "", password: "", role: "doctor" }); setShowCreate(false); await load(); }
    catch (err) { setError(err.message); }
  };
  const openAssign = (patient) => {
    setAssignPatient(patient);
    setAssignedDoctors((patient.doctors || []).map(String));
  };
  const saveDoctors = async () => {
    try {
      await api.patch(`/admin/patients/${assignPatient.patientProfileId}/doctors`, { doctors: assignedDoctors });
      setAssignPatient(null); await load();
    } catch (err) { setError(err.message); }
  };
  if (page === "appointments") return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "المواعيد" : "Appointments"} subtitle={isArabic ? "سياسة الوصول إلى البيانات" : "Data access policy"} />
    <div className="alert alert-info">{isArabic ? "لا تعرض واجهة الأدمن المواعيد أو السجلات الطبية؛ هذا مقصود لحماية خصوصية المرضى. يمكن للطبيب والمريض الاطلاع على مواعيدهم من حساباتهم." : "The admin interface does not expose appointments or clinical records. This is intentional to protect patient privacy. Patients and their assigned doctors can view appointments from their own accounts."}</div>
  </div>;

  const filtered = rows.filter((item) => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()));
  const cell = (item, path) => path.split(".").reduce((v, key) => v?.[key], item);
  const columns = page === "activity"
    ? [["action", "العملية", "Action"], ["resource", "المورد", "Resource"], ["user.name", "المستخدم", "User"], ["createdAt", "التاريخ", "Date"], ["ip", "عنوان IP", "IP"]]
    : page === "doctors"
      ? [["name", "الطبيب", "Doctor"], ["email", "البريد الإلكتروني", "Email"], ["specialty", "التخصص", "Specialty"], ["isActive", "الحالة", "Active"]]
      : page === "patients"
        ? [["name", "الاسم", "Name"], ["email", "البريد الإلكتروني", "Email"], ["isActive", "الحالة", "Active"], ["patientProfileId", "معرّف الملف", "Patient record ID"]]
        : [["name", "الاسم", "Name"], ["email", "البريد الإلكتروني", "Email"], ["role", "الدور", "Role"], ["isActive", "الحالة", "Active"]];

  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? config.ar : config.en} subtitle={isArabic ? "بيانات المستخدمين وسجل النظام من الـ Backend" : "Users and system audit records from the backend"} />
    <section className="card-box p-3">
      <div className="d-flex flex-wrap gap-2 justify-content-between mb-3">
        <input className="form-control" style={{ maxWidth: 320 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "بحث..." : "Search..."} />
        {page === "users" && <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>{isArabic ? "إضافة مستخدم" : "Create User"}</button>}
      </div>
      {showCreate && <form className="border rounded p-3 mb-3" onSubmit={createUser}>
        <div className="row g-2">
          <div className="col-md-3"><input className="form-control" placeholder={isArabic ? "الاسم" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="col-md-3"><input className="form-control" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="col-md-3"><input className="form-control" type="password" minLength="8" placeholder={isArabic ? "كلمة المرور" : "Password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
          <div className="col-md-2"><select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="doctor">Doctor</option><option value="admin">Admin</option></select></div>
          <div className="col-md-1"><button className="btn btn-success w-100">{isArabic ? "حفظ" : "Save"}</button></div>
        </div>
      </form>}
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <p>{isArabic ? "جارٍ تحميل البيانات..." : "Loading data..."}</p> : <div className="table-responsive">
        <table className="table table-hover align-middle"><thead><tr>{columns.map(([key, ar, en]) => <th key={key}>{isArabic ? ar : en}</th>)}{page !== "activity" && <th>{isArabic ? "إجراءات" : "Actions"}</th>}</tr></thead>
          <tbody>{filtered.map((item) => <tr key={item.id || item._id}>
            {columns.map(([key]) => <td key={key}>{String(cell(item, key) ?? "—")}</td>)}
            {page !== "activity" && <td className="d-flex gap-1">
              <button className={`btn btn-sm ${item.isActive ? "btn-outline-danger" : "btn-outline-success"}`} disabled={String(item.id || item._id) === String(user?.id || user?._id)} onClick={() => toggleActive(item)}>{item.isActive ? (isArabic ? "تعطيل" : "Deactivate") : (isArabic ? "تفعيل" : "Activate")}</button>
              {page === "patients" && <button className="btn btn-sm btn-outline-primary" onClick={() => openAssign(item)}>{isArabic ? "إسناد طبيب" : "Assign Doctors"}</button>}
            </td>}
          </tr>)}</tbody>
        </table>
        {!filtered.length && <p className="text-center text-secondary">{isArabic ? "لا توجد سجلات." : "No records found."}</p>}
      </div>}
    </section>
    {assignPatient && <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,.45)" }}>
      <div className="modal-dialog"><div className="modal-content">
        <div className="modal-header"><h5>{isArabic ? "إسناد الأطباء للمريض" : "Assign doctors to patient"}</h5><button className="btn-close" onClick={() => setAssignPatient(null)} /></div>
        <div className="modal-body"><p>{assignPatient.name}</p><select multiple className="form-select" style={{ minHeight: 180 }} value={assignedDoctors} onChange={(e) => setAssignedDoctors(Array.from(e.target.selectedOptions, (option) => option.value))}>
          {doctors.filter((d) => d.isActive).map((d) => <option key={d.id || d._id} value={d.id || d._id}>{d.name} — {d.specialty || d.email}</option>)}
        </select><small className="text-secondary">{isArabic ? "استخدم Ctrl أو Cmd لاختيار أكثر من طبيب." : "Use Ctrl or Cmd to select multiple doctors."}</small></div>
        <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setAssignPatient(null)}>{isArabic ? "إلغاء" : "Cancel"}</button><button className="btn btn-primary" onClick={saveDoctors}>{isArabic ? "حفظ" : "Save"}</button></div>
      </div></div>
    </div>}
  </div>;
}
