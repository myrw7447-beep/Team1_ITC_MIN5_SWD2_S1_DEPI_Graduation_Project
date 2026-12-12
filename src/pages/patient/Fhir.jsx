import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

export default function Fhir() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [resources, setResources] = useState({ patient: null, observations: null, medications: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get("/me/profile");
        const patientId = data.patient?.id || data.patient?._id;
        if (!patientId) throw new Error("Patient profile is not available");
        const [patient, observations, medications] = await Promise.all([
          api.get(`/fhir/Patient/${patientId}`),
          api.get(`/fhir/Observation?patient=${encodeURIComponent(patientId)}`),
          api.get(`/fhir/MedicationRequest?patient=${encodeURIComponent(patientId)}`),
        ]);
        if (active) setResources({ patient: patient.data, observations: observations.data, medications: medications.data });
      } catch (err) { if (active) setError(err.message); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  const count = (bundle) => bundle?.total ?? bundle?.entry?.length ?? 0;
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "السجل الصحي بصيغة FHIR" : "FHIR Medical Record"} subtitle={isArabic ? "الموارد الطبية المسترجعة مباشرة من FHIR API" : "Clinical resources retrieved directly from the FHIR API"} />
    {loading && <p>{isArabic ? "جارٍ تحميل موارد FHIR..." : "Loading FHIR resources..."}</p>}
    {error && <div className="alert alert-danger">{error}</div>}
    {!loading && !error && <>
      <div className="row g-3 mb-3">
        {[
          ["Patient", resources.patient ? 1 : 0],
          ["Observation", count(resources.observations)],
          ["MedicationRequest", count(resources.medications)],
        ].map(([name, value]) => <div className="col-md-4" key={name}><div className="card-box p-3"><div className="text-secondary">{name}</div><h3>{value}</h3></div></div>)}
      </div>
      {[["Patient", resources.patient], ["Observation Bundle", resources.observations], ["MedicationRequest Bundle", resources.medications]].map(([name, value]) => <section className="card-box p-3 mb-3" key={name}>
        <h5>{name}</h5><pre className="mb-0 text-wrap" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(value, null, 2)}</pre>
      </section>)}
    </>}
  </div>;
}
