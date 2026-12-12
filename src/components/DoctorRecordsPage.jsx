import { useCallback, useEffect, useState } from "react";
import PageHeader from "./PageHeader.jsx";
import { api } from "../services/api.js";

const configs = {
  notes: {
    endpoint: "/doctor/notes", key: "notes", title: ["الملاحظات الطبية", "Clinical Notes"],
    fields: [["title", "العنوان", "Title", "text"], ["text", "الملاحظة", "Note", "textarea"], ["date", "التاريخ", "Date", "date"]],
    columns: [["patient.user.name", "المريض", "Patient"], ["title", "العنوان", "Title"], ["text", "الملاحظة", "Note"], ["date", "التاريخ", "Date"]],
    deletePath: (id) => `/notes/${id}`,
  },
  medications: {
    endpoint: "/doctor/medications", key: "medications", title: ["الوصفات الطبية", "Prescriptions"],
    fields: [["name", "اسم الدواء", "Medication", "text"], ["dose", "الجرعة", "Dose", "text"], ["frequency", "التكرار", "Frequency", "text"], ["duration", "المدة", "Duration", "text"], ["startDate", "تاريخ البدء", "Start date", "date"]],
    columns: [["patient.user.name", "المريض", "Patient"], ["name", "الدواء", "Medication"], ["dose", "الجرعة", "Dose"], ["frequency", "التكرار", "Frequency"], ["duration", "المدة", "Duration"], ["isActive", "نشط", "Active"]],
    deletePath: (id) => `/medications/${id}`,
  },
  labs: {
    endpoint: "/doctor/lab-results", key: "labResults", title: ["نتائج التحاليل", "Lab Results"],
    fields: [["testName", "اسم التحليل", "Test name", "text"], ["valueText", "النتيجة النصية", "Text result", "text"], ["status", "الحالة", "Status", "select"]],
    columns: [["patient.user.name", "المريض", "Patient"], ["testName", "التحليل", "Test"], ["valueText", "النتيجة", "Result"], ["value", "القيمة", "Value"], ["unit", "الوحدة", "Unit"], ["status", "الحالة", "Status"], ["date", "التاريخ", "Date"]],
    deletePath: (id) => `/lab-results/${id}`,
  },
};

export default function DoctorRecordsPage({ type, lang }) {
  const cfg = configs[type];
  const isArabic = lang === "ar";
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [form, setForm] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [recordsResponse, patientsResponse] = await Promise.all([
        api.get(`${cfg.endpoint}?limit=100`), api.get("/doctor/patients?limit=100")
      ]);
      setRecords(recordsResponse.data?.[cfg.key] || []);
      setPatients(patientsResponse.data?.patients || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [cfg]);

  useEffect(() => { load(); }, [load]);

  const create = async (event) => {
    event.preventDefault();
    if (!patientId) { setError(isArabic ? "اختر المريض أولًا." : "Select a patient first."); return; }
    setSaving(true); setError("");
    try {
      const payload = { ...form };
      if (type === "notes") {
        await api.post(`/patients/${patientId}/notes`, payload);
      } else if (type === "medications") {
        await api.post(`/patients/${patientId}/medications`, payload);
      } else {
        payload.state = "completed";
        await api.post(`/patients/${patientId}/lab-results`, payload);
      }
      setForm({}); setShowForm(false); await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const remove = async (record) => {
    if (!window.confirm(isArabic ? "هل تريد حذف هذا السجل؟" : "Delete this record?")) return;
    try { await api.delete(cfg.deletePath(record.id || record._id)); await load(); }
    catch (err) { setError(err.message); }
  };

  const value = (record, path) => path.split(".").reduce((v, key) => v?.[key], record);
  const visible = records.filter((record) => JSON.stringify(record).toLowerCase().includes(search.toLowerCase()));
  return <div className="container-fluid py-2">
    <PageHeader title={cfg.title[isArabic ? 0 : 1]} subtitle={isArabic ? "إدارة السجلات الطبية الفعلية عبر API" : "Manage real clinical records through the API"} />
    <div className="card-box p-3">
      <div className="d-flex flex-wrap gap-2 justify-content-between mb-3">
        <input className="form-control" style={{ maxWidth: 320 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "بحث في السجلات..." : "Search records..."} />
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>{showForm ? (isArabic ? "إغلاق" : "Close") : (isArabic ? "إضافة سجل" : "Add Record")}</button>
      </div>
      {showForm && <form className="border rounded p-3 mb-3" onSubmit={create}>
        <h6>{isArabic ? "سجل جديد" : "New Record"}</h6>
        <label className="form-label">{isArabic ? "المريض" : "Patient"}</label>
        <select className="form-select mb-3" value={patientId} onChange={(e) => setPatientId(e.target.value)} required>
          <option value="">{isArabic ? "اختر المريض" : "Select patient"}</option>
          {patients.map((p) => <option key={p.id || p._id} value={p.id || p._id}>{p.user?.name || "—"}</option>)}
        </select>
        <div className="row g-3">
          {cfg.fields.map(([name, ar, en, kind]) => <div className="col-md-6" key={name}>
            <label className="form-label">{isArabic ? ar : en}</label>
            {kind === "textarea" ? <textarea className="form-control" rows="3" value={form[name] || ""} onChange={(e) => setForm((v) => ({ ...v, [name]: e.target.value }))} required={name === "text"} /> :
              kind === "select" ? <select className="form-select" value={form[name] || "normal"} onChange={(e) => setForm((v) => ({ ...v, [name]: e.target.value }))}><option value="normal">normal</option><option value="high">high</option><option value="low">low</option></select> :
              <input className="form-control" type={kind} value={form[name] || (name === "date" || name === "startDate" ? new Date().toISOString().slice(0,10) : "")} onChange={(e) => setForm((v) => ({ ...v, [name]: e.target.value }))} required={["text","testName","name","dose","frequency"].includes(name)} />}
          </div>)}
        </div>
        <button className="btn btn-success mt-3" disabled={saving}>{saving ? "..." : (isArabic ? "حفظ في قاعدة البيانات" : "Save to Database")}</button>
      </form>}
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <p className="text-secondary">{isArabic ? "جارٍ تحميل البيانات..." : "Loading records..."}</p> : <div className="table-responsive">
        <table className="table table-hover align-middle"><thead><tr>{cfg.columns.map(([key, ar, en]) => <th key={key}>{isArabic ? ar : en}</th>)}<th>{isArabic ? "إجراء" : "Action"}</th></tr></thead>
          <tbody>{visible.map((record) => <tr key={record.id || record._id}>{cfg.columns.map(([key]) => <td key={key}>{String(value(record,key) ?? "—")}</td>)}<td><button className="btn btn-sm btn-outline-danger" onClick={() => remove(record)}>{isArabic ? "حذف" : "Delete"}</button></td></tr>)}</tbody>
        </table>
        {!visible.length && <p className="text-center text-secondary py-4">{isArabic ? "لا توجد سجلات." : "No records found."}</p>}
      </div>}
    </div>
  </div>;
}
