import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { doctorPatients, getVisits } from "../../data/doctorPatients.js";

function PatientDetails() {
  const { id } = useParams();
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const i = isArabic ? 0 : 1;

  const [activeTab, setActiveTab] = useState("overview");

  const patient = doctorPatients.find((item) => String(item.id) === String(id));

  const backLink = (
    <div className="mb-3">
      <Link to="/doctor/patients" className="btn btn-light border">
        <i className={`bi ${isArabic ? "bi-arrow-right" : "bi-arrow-left"} me-2`}></i>
        {isArabic ? "العودة إلى المرضى" : "Back to Patients"}
      </Link>
    </div>
  );

  if (!patient) {
    return (
      <div className="doctor-patient-details">
        <PageHeader
          title={isArabic ? "تفاصيل المريض" : "Patient Details"}
          subtitle={isArabic ? "المريض غير موجود" : "Patient not found"}
        />
        {backLink}
        <div className="card-box p-4 text-center text-secondary">
          {isArabic
            ? "لا يوجد مريض بهذا الرقم."
            : "No patient exists with this ID."}
        </div>
      </div>
    );
  }

  const visits = getVisits(patient);

  const tabs = [
    {
      id: "overview",
      label: isArabic ? "نظرة عامة" : "Overview",
      icon: "bi-grid",
    },
    {
      id: "history",
      label: isArabic ? "التاريخ الطبي" : "Medical History",
      icon: "bi-clock-history",
    },
    {
      id: "visits",
      label: isArabic ? "الزيارات السابقة" : "Visit History",
      icon: "bi-calendar-check",
    },
  ];

  const genderText =
    patient.gender === "Male"
      ? isArabic ? "ذكر" : "Male"
      : isArabic ? "أنثى" : "Female";

  const isActive = patient.status === "Active";

  return (
    <div className="doctor-patient-details">
      <PageHeader
        title={isArabic ? "تفاصيل المريض" : "Patient Details"}
        subtitle={
          isArabic
            ? "عرض المعلومات الطبية والشخصية للمريض"
            : "View patient personal and medical information"
        }
      />

      {backLink}

      <div className="card-box p-3 p-md-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-center gap-3">
          <div
            className="rounded-circle d-flex justify-content-center align-items-center flex-shrink-0"
            style={{
              width: "85px",
              height: "85px",
              background: "var(--primary-soft)",
              color: "var(--primary)",
              fontSize: "32px",
            }}
          >
            <i className="bi bi-person-fill"></i>
          </div>

          <div className="flex-grow-1 text-center text-md-start">
            <h4 className="mb-1">{patient.name[i]}</h4>
            <p className="text-secondary mb-2">
              {patient.age} {isArabic ? "سنة" : "years"} · {genderText}
            </p>
            <span
              className={`status-badge ${
                isActive ? "badge-confirmed" : "badge-cancelled"
              }`}
            >
              {isActive
                ? isArabic ? "نشط" : "Active"
                : isArabic ? "غير نشط" : "Inactive"}
            </span>
          </div>

          <div className="text-center text-md-end">
            <small className="text-secondary d-block">
              {isArabic ? "فصيلة الدم" : "Blood Type"}
            </small>
            <h4 className="mb-0" style={{ color: "var(--primary)" }}>
              {patient.bloodType}
            </h4>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card-box p-3 h-100">
            <div className="d-flex align-items-center gap-3">
              <div className="doctor-stat-icon">
                <i className="bi bi-telephone"></i>
              </div>
              <div>
                <small className="text-secondary">
                  {isArabic ? "رقم الهاتف" : "Phone Number"}
                </small>
                <p className="mb-0 fw-semibold">{patient.phone}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card-box p-3 h-100">
            <div className="d-flex align-items-center gap-3">
              <div className="doctor-stat-icon">
                <i className="bi bi-envelope"></i>
              </div>
              <div>
                <small className="text-secondary">
                  {isArabic ? "البريد الإلكتروني" : "Email"}
                </small>
                <p className="mb-0 fw-semibold text-break">{patient.email}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card-box p-3 h-100">
            <div className="d-flex align-items-center gap-3">
              <div className="doctor-stat-icon">
                <i className="bi bi-calendar-event"></i>
              </div>
              <div>
                <small className="text-secondary">
                  {isArabic ? "آخر زيارة" : "Last Visit"}
                </small>
                <p className="mb-0 fw-semibold">{patient.lastVisit}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-wrap gap-2 border-bottom pb-3 mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn ${
                activeTab === tab.id ? "btn-primary" : "btn-light border"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={`bi ${tab.icon} me-2`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div>
            <h5 className="mb-3">
              {isArabic ? "المعلومات الأساسية" : "Basic Information"}
            </h5>

            <div className="row g-3">
              <div className="col-md-6">
                <div className="p-3 rounded border h-100">
                  <small className="text-secondary">
                    {isArabic ? "الحالة الصحية" : "Medical Condition"}
                  </small>
                  <h6 className="mt-2 mb-0">{patient.condition[i]}</h6>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded border h-100">
                  <small className="text-secondary">
                    {isArabic ? "العنوان" : "Address"}
                  </small>
                  <h6 className="mt-2 mb-0">{patient.address[i]}</h6>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded border h-100">
                  <small className="text-secondary">
                    {isArabic ? "الحساسية" : "Allergies"}
                  </small>
                  <h6 className="mt-2 mb-0">{patient.allergies[i]}</h6>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded border h-100">
                  <small className="text-secondary">
                    {isArabic ? "التاريخ الطبي" : "Medical History"}
                  </small>
                  <h6 className="mt-2 mb-0">{patient.medicalHistory[i]}</h6>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div>
            <h5 className="mb-3">
              {isArabic ? "التاريخ الطبي للمريض" : "Patient Medical History"}
            </h5>

            <div className="p-3 rounded border">
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-heart-pulse text-danger fs-5"></i>
                <h6 className="mb-0">
                  {isArabic ? "الحالة الصحية" : "Medical Condition"}
                </h6>
              </div>
              <p className="mb-0">{patient.condition[i]}</p>
            </div>

            <div className="p-3 rounded border mt-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-exclamation-triangle text-warning fs-5"></i>
                <h6 className="mb-0">
                  {isArabic ? "الحساسية" : "Allergies"}
                </h6>
              </div>
              <p className="mb-0">{patient.allergies[i]}</p>
            </div>

            <div className="p-3 rounded border mt-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-journal-medical text-primary fs-5"></i>
                <h6 className="mb-0">
                  {isArabic ? "الأمراض السابقة" : "Previous Conditions"}
                </h6>
              </div>
              <p className="mb-0">{patient.medicalHistory[i]}</p>
            </div>
          </div>
        )}

        {activeTab === "visits" && (
          <div>
            <h5 className="mb-3">
              {isArabic ? "سجل الزيارات" : "Visit History"}
            </h5>

            {visits.map((visit) => (
              <div key={visit.id} className="border rounded p-3 mb-3">
                <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-2">
                  <h6 className="mb-0">{visit.reason[i]}</h6>
                  <small className="text-secondary">
                    <i className="bi bi-calendar3 me-1"></i>
                    {visit.date}
                  </small>
                </div>

                <p className="text-secondary small mb-2">{visit.doctor[i]}</p>

                <p className="mb-0">{visit.notes[i]}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientDetails;
