import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function PatientDetails() {
  const { id } = useParams();
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [patient, setPatient] = useState(null);
  const [visits, setVisits] = useState([]);
  const [clinical, setClinical] = useState({ labs: [], medications: [], notes: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get(`/patients/${encodeURIComponent(id)}`),
      api.get(`/patients/${encodeURIComponent(id)}/visits`),
      api.get(`/patients/${encodeURIComponent(id)}/lab-results?limit=100`),
      api.get(`/patients/${encodeURIComponent(id)}/medications?limit=100`),
      api.get(`/patients/${encodeURIComponent(id)}/notes?limit=100`),
    ])
      .then(([patientResponse, visitsResponse, labsResponse, medsResponse, notesResponse]) => {
        if (active) {
          setPatient(patientResponse.data?.patient);
          setVisits(visitsResponse.data?.visits || []);
          setClinical({ labs: labsResponse.data?.labResults || [], medications: medsResponse.data?.medications || [], notes: notesResponse.data?.notes || [] });
        }
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "ملف المريض" : "Patient Record"} subtitle={isArabic ? "بيانات مسترجعة من السجل الطبي" : "Patient information retrieved from the medical record"} />
    <Link to="/doctor/patients" className="btn btn-outline-secondary mb-3">{isArabic ? "العودة للمرضى" : "Back to Patients"}</Link>
    {loading && <p>{isArabic ? "جارٍ التحميل..." : "Loading..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {patient && <section className="card-box p-3 mb-3">
      <h4>{patient.user?.name || "—"}</h4>
      <div className="row g-3 mt-1">
        {[["Email", patient.user?.email], ["Date of birth", patient.dateOfBirth], ["Gender", patient.gender], ["Blood type", patient.bloodType]].map(([label, value]) => <div className="col-md-3" key={label}><small className="text-secondary">{label}</small><div>{value || "—"}</div></div>)}
      </div>
    </section>}
    <section className="card-box p-3">
      <h5>{isArabic ? "الزيارات المكتملة" : "Completed Visits"}</h5>
      {visits.length ? visits.map((visit) => <article className="border-bottom py-3" key={visit.id}>
        <strong>{new Date(visit.date).toLocaleString(isArabic ? "ar-EG" : "en-US")}</strong>
        <div>{visit.reason}</div><small className="text-secondary">{visit.notes || (isArabic ? "لا توجد ملاحظات مرتبطة." : "No notes attached.")}</small>
      </article>) : <p className="text-secondary">{isArabic ? "لا توجد زيارات مكتملة مسجلة." : "No completed visits recorded."}</p>}
    </section>
    {[
      ["labs", isArabic ? "نتائج التحاليل" : "Lab Results", ["testName", "valueText", "value", "unit", "status", "date"]],
      ["medications", isArabic ? "الأدوية" : "Medications", ["name", "dose", "frequency", "duration", "isActive"]],
      ["notes", isArabic ? "الملاحظات الطبية" : "Clinical Notes", ["title", "text", "date"]],
    ].map(([key, title, fields]) => <section className="card-box p-3 mt-3" key={key}>
      <h5>{title}</h5>
      {clinical[key].length ? clinical[key].map((record, index) => <article className="border-bottom py-2" key={record.id || record._id || index}>
        {fields.map((field) => record[field] !== undefined && record[field] !== null && <div key={field}><strong>{field}: </strong>{String(record[field])}</div>)}
      </article>) : <p className="text-secondary mb-0">{isArabic ? "لا توجد سجلات." : "No records."}</p>}
    </section>)}
  </div>;
}
