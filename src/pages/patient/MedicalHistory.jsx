import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function MedicalHistory() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [data, setData] = useState({ labs: [], medications: [], appointments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/me/lab-results"), api.get("/me/medications"), api.get("/me/appointments")
    ]).then(([labs, meds, appts]) => {
      if (active) setData({
        labs: labs.data?.labResults || [],
        medications: meds.data?.medications || [],
        appointments: appts.data?.appointments || [],
      });
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const sections = [
    ["labs", isArabic ? "نتائج التحاليل" : "Lab Results", ["testName", "valueText", "status", "date"]],
    ["medications", isArabic ? "الأدوية" : "Medications", ["name", "dose", "frequency", "startDate"]],
    ["appointments", isArabic ? "المواعيد" : "Appointments", ["doctor.name", "reason", "status", "date"]],
  ];
  const get = (obj, key) => key.split(".").reduce((v, k) => v?.[k], obj);
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "التاريخ الطبي" : "Medical History"} subtitle={isArabic ? "ملخص السجلات الفعلية المسجلة في قاعدة البيانات" : "A summary of records stored in your account"} />
    {loading && <p>{isArabic ? "جارٍ تحميل السجلات..." : "Loading records..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {!loading && !error && sections.map(([key, title, fields]) => <section className="card-box p-3 mb-3" key={key}>
      <h5>{title}</h5>
      {data[key].length ? <div className="table-responsive"><table className="table align-middle"><tbody>
        {data[key].map((item, i) => <tr key={item.id || item._id || i}><td>{fields.map((field) => <div key={field}><strong>{field}: </strong>{get(item, field) ?? "—"}</div>)}</td></tr>)}
      </tbody></table></div> : <p className="text-secondary mb-0">{isArabic ? "لا توجد سجلات حتى الآن." : "No records yet."}</p>}
    </section>)}
  </div>;
}
