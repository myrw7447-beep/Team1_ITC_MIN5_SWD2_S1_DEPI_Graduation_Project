import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function Fhir() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [resources, setResources] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/doctor/patients?limit=100").then(({ data }) => setPatients(data.patients || [])).catch((err) => setError(err.message));
  }, []);

  const load = async (event) => {
    event.preventDefault();
    if (!patientId) return;
    setLoading(true); setError(""); setResources(null);
    try {
      const [patient, observations, medications] = await Promise.all([
        api.get(`/fhir/Patient/${encodeURIComponent(patientId)}`),
        api.get(`/fhir/Observation?patient=${encodeURIComponent(patientId)}`),
        api.get(`/fhir/MedicationRequest?patient=${encodeURIComponent(patientId)}`),
      ]);
      setResources({ patient: patient.data, observations: observations.data, medications: medications.data });
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "تكامل FHIR" : "FHIR Integration"} subtitle={isArabic ? "استرجاع موارد المريض وفق معيار FHIR" : "Retrieve patient resources using the FHIR standard"} />
    <form className="card-box p-3 mb-3 d-flex gap-2" onSubmit={load}>
      <select className="form-select" value={patientId} onChange={(e) => setPatientId(e.target.value)} required>
        <option value="">{isArabic ? "اختر مريضًا" : "Select patient"}</option>
        {patients.map((patient) => <option key={patient.id || patient._id} value={patient.id || patient._id}>{patient.user?.name || patient.id}</option>)}
      </select>
      <button className="btn btn-primary" disabled={loading}>{isArabic ? "تحميل" : "Load"}</button>
    </form>
    {loading && <p>{isArabic ? "جارٍ جلب موارد FHIR..." : "Fetching FHIR resources..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {resources && Object.entries(resources).map(([key, value]) => <section className="card-box p-3 mb-3" key={key}>
      <h5>{key}</h5><pre className="mb-0" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(value, null, 2)}</pre>
    </section>)}
  </div>;
}
