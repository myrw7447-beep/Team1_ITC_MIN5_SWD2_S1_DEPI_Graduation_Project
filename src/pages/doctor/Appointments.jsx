import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function Appointments() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const { data } = await api.get("/doctor/appointments?limit=100"); setItems(data.appointments || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const update = async (item, status) => {
    try { await api.patch(`/appointments/${item.id || item._id}`, { status }); await load(); }
    catch (err) { setError(err.message); }
  };
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "المواعيد" : "Appointments"} subtitle={isArabic ? "المواعيد المسجلة لمرضاك" : "Appointments recorded for your patients"} />
    <div className="card-box p-3">
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <p>{isArabic ? "جارٍ التحميل..." : "Loading..."}</p> : <div className="table-responsive">
        <table className="table align-middle"><thead><tr><th>{isArabic ? "المريض" : "Patient"}</th><th>{isArabic ? "التاريخ" : "Date"}</th><th>{isArabic ? "السبب" : "Reason"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th>{isArabic ? "الإجراء" : "Actions"}</th></tr></thead>
          <tbody>{items.map((a) => <tr key={a.id || a._id}><td>{a.patient?.user?.name || "—"}</td><td>{new Date(a.date).toLocaleString(isArabic ? "ar-EG" : "en-US")}</td><td>{a.reason}</td><td>{a.status}</td><td className="d-flex gap-1">{a.status === "scheduled" && <><button className="btn btn-sm btn-success" onClick={() => update(a,"completed")}>{isArabic ? "إكمال" : "Complete"}</button><button className="btn btn-sm btn-outline-danger" onClick={() => update(a,"cancelled")}>{isArabic ? "إلغاء" : "Cancel"}</button></>}</td></tr>)}</tbody>
        </table>
        {!items.length && <p className="text-center text-secondary">{isArabic ? "لا توجد مواعيد مسجلة." : "No appointments recorded."}</p>}
      </div>}
    </div>
  </div>;
}
