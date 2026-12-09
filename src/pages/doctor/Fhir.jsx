
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Fhir() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const resources = [
    {
      id: "PAT-001",
      patient: "أحمد محمد",
      resourceType: "Patient",
      description: "Patient demographic information",
      date: "2026-12-08",
      status: "Active",
      details: {
        "Patient ID": "PAT-001",
        "Name": "أحمد محمد",
        "Gender": "Male",
        "Birth Date": "1995-04-12",
        "Phone": "01012345678",
      },
    },
    {
      id: "OBS-001",
      patient: "سارة علي",
      resourceType: "Observation",
      description: "Blood pressure measurement",
      date: "2026-12-07",
      status: "Active",
      details: {
        "Resource ID": "OBS-001",
        "Patient": "سارة علي",
        "Type": "Blood Pressure",
        "Value": "120/80 mmHg",
        "Date": "2026-12-07",
      },
    },
    {
      id: "ENC-001",
      patient: "محمود حسن",
      resourceType: "Encounter",
      description: "Patient consultation record",
      date: "2026-12-06",
      status: "Completed",
      details: {
        "Resource ID": "ENC-001",
        "Patient": "محمود حسن",
        "Type": "Outpatient Visit",
        "Date": "2026-12-06",
        "Status": "Completed",
      },
    },
    {
      id: "MED-001",
      patient: "منى أحمد",
      resourceType: "MedicationRequest",
      description: "Medication prescription record",
      date: "2026-12-05",
      status: "Active",
      details: {
        "Resource ID": "MED-001",
        "Patient": "منى أحمد",
        "Medication": "فيتامين د",
        "Dosage": "1000 IU",
        "Status": "Active",
      },
    },
    {
      id: "CON-001",
      patient: "عمر علي",
      resourceType: "Condition",
      description: "Patient medical condition",
      date: "2026-12-04",
      status: "Active",
      details: {
        "Resource ID": "CON-001",
        "Patient": "عمر علي",
        "Condition": "الربو",
        "Clinical Status": "Active",
        "Date": "2026-12-04",
      },
    },
  ];

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedResource, setSelectedResource] = useState(null);

  const resourceTypes = [
    "All",
    "Patient",
    "Observation",
    "Encounter",
    "MedicationRequest",
    "Condition",
  ];

  const filteredResources = resources.filter((resource) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      resource.patient.toLowerCase().includes(searchText) ||
      resource.id.toLowerCase().includes(searchText) ||
      resource.resourceType.toLowerCase().includes(searchText);

    const matchesType =
      typeFilter === "All" || resource.resourceType === typeFilter;

    return matchesSearch && matchesType;
  });

  const getResourceIcon = (type) => {
    const icons = {
      Patient: "bi-person-vcard",
      Observation: "bi-activity",
      Encounter: "bi-calendar2-check",
      MedicationRequest: "bi-capsule",
      Condition: "bi-heart-pulse",
    };

    return icons[type] || "bi-file-medical";
  };

  const getResourceDescription = (description) => {
    if (!isArabic) return description;

    const descriptions = {
      "Patient demographic information": "البيانات الشخصية للمريض",
      "Blood pressure measurement": "قياس ضغط الدم",
      "Patient consultation record": "سجل استشارة المريض",
      "Medication prescription record": "سجل وصف الدواء",
      "Patient medical condition": "الحالة الطبية للمريض",
    };

    return descriptions[description] || description;
  };

  const getDetailLabel = (label) => {
    if (!isArabic) return label;

    const labels = {
      "Patient ID": "رقم المريض",
      "Resource ID": "رقم السجل",
      "Name": "الاسم",
      "Gender": "النوع",
      "Birth Date": "تاريخ الميلاد",
      "Phone": "رقم الهاتف",
      "Patient": "المريض",
      "Type": "النوع",
      "Value": "القيمة",
      "Date": "التاريخ",
      "Status": "الحالة",
      "Medication": "الدواء",
      "Dosage": "الجرعة",
      "Condition": "الحالة المرضية",
      "Clinical Status": "الحالة السريرية",
    };

    return labels[label] || label;
  };

  const getDetailValue = (value) => {
    if (!isArabic) return value;

    const values = {
      "Male": "ذكر",
      "Female": "أنثى",
      "Blood Pressure": "ضغط الدم",
      "Outpatient Visit": "زيارة خارجية",
      "Completed": "مكتمل",
      "Active": "نشط",
      "Asthma": "الربو",
    };

    return values[value] || value;
  };

  const getResourceLabel = (type) => {
    if (!isArabic) return type;

    const labels = {
      Patient: "بيانات المريض",
      Observation: "الملاحظات والقياسات",
      Encounter: "الزيارات الطبية",
      MedicationRequest: "الوصفات الطبية",
      Condition: "الحالات المرضية",
    };

    return labels[type] || type;
  };

  return (
    <div className="doctor-fhir-page">
      <PageHeader
        title={isArabic ? "السجلات الطبية الإلكترونية" : "FHIR Records"}
        subtitle={
          isArabic
            ? "عرض وإدارة موارد البيانات الطبية للمرضى"
            : "View and explore patient healthcare resources"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "إجمالي السجلات" : "Total Resources"}
                </p>
                <h3 className="mb-0">{resources.length}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-database"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "أنواع الموارد" : "Resource Types"}
                </p>
                <h3 className="mb-0">
                  {new Set(resources.map((item) => item.resourceType)).size}
                </h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-collection"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "السجلات النشطة" : "Active Resources"}
                </p>
                <h3 className="mb-0">
                  {resources.filter((item) => item.status === "Active").length}
                </h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-check-circle"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4 mb-4">
        <div className="d-flex align-items-start gap-3">
          <div className="doctor-stat-icon flex-shrink-0">
            <i className="bi bi-shield-check"></i>
          </div>

          <div>
            <h5 className="mb-2">FHIR</h5>
            <p className="text-secondary mb-0">
              {isArabic
                ? "FHIR هو معيار لتبادل البيانات الصحية إلكترونياً، ويساعد على تنظيم المعلومات الطبية في موارد مثل Patient و Observation و Encounter."
                : "FHIR is a standard for exchanging healthcare information electronically. It organizes medical data into resources such as Patient, Observation, and Encounter."}
            </p>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="mb-4">
          <h5 className="mb-1">
            {isArabic ? "موارد FHIR" : "FHIR Resources"}
          </h5>
          <p className="text-secondary small mb-0">
            {isArabic
              ? "ابحث عن السجلات واستعرض تفاصيل الموارد الطبية"
              : "Search and explore available healthcare resources"}
          </p>
        </div>

        
        <div className="row g-3 mb-4">
          <div className="col-12 col-lg-6">
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>

              <input
                type="text"
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isArabic
                    ? "ابحث برقم السجل أو اسم المريض..."
                    : "Search by ID, patient, or resource type..."
                }
              />
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "All"
                    ? isArabic
                      ? "كل أنواع الموارد"
                      : "All Resource Types"
                    : getResourceLabel(type)}
                </option>
              ))}
            </select>
          </div>
        </div>

        
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>{isArabic ? "رقم السجل" : "Resource ID"}</th>
                <th>{isArabic ? "المريض" : "Patient"}</th>
                <th>{isArabic ? "نوع المورد" : "Resource Type"}</th>
                <th>{isArabic ? "الوصف" : "Description"}</th>
                <th>{isArabic ? "التاريخ" : "Date"}</th>
                <th>{isArabic ? "الحالة" : "Status"}</th>
                <th>{isArabic ? "التفاصيل" : "Details"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredResources.map((resource) => (
                <tr key={resource.id}>
                  <td className="fw-semibold">{resource.id}</td>

                  <td>{resource.patient}</td>

                  <td>
                    <span className="d-inline-flex align-items-center gap-2">
                      <i
                        className={`bi ${getResourceIcon(
                          resource.resourceType
                        )} text-primary`}
                      ></i>
                      {resource.resourceType}
                    </span>
                  </td>

                  <td>{getResourceDescription(resource.description)}</td>

                  <td>{resource.date}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        resource.status === "Active"
                          ? "badge-confirmed"
                          : "badge-cancelled"
                      }`}
                    >
                      {resource.status === "Active"
                        ? isArabic
                          ? "نشط"
                          : "Active"
                        : isArabic
                          ? "مكتمل"
                          : "Completed"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setSelectedResource(resource)}
                    >
                      <i className="bi bi-eye me-1"></i>
                      {isArabic ? "عرض" : "View"}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredResources.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-secondary">
                    <i className="bi bi-database-x fs-3 d-block mb-2"></i>
                    {isArabic
                      ? "لا توجد سجلات مطابقة"
                      : "No resources found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
      {selectedResource && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            role="document"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title">
                    {isArabic ? "تفاصيل السجل" : "Resource Details"}
                  </h5>
                  <small className="text-secondary">
                    {selectedResource.id}
                  </small>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedResource(null)}
                  aria-label="Close"
                ></button>
              </div>

              <div className="modal-body">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="doctor-stat-icon">
                    <i
                      className={`bi ${getResourceIcon(
                        selectedResource.resourceType
                      )}`}
                    ></i>
                  </div>

                  <div>
                    <h6 className="mb-1">
                      {getResourceLabel(selectedResource.resourceType)}
                    </h6>
                    <p className="text-secondary small mb-0">
                      {selectedResource.patient}
                    </p>
                  </div>
                </div>

                {Object.entries(selectedResource.details).map(
                  ([key, value]) => (
                    <div
                      key={getDetailLabel(key)}
                      className="d-flex justify-content-between gap-3 border-bottom py-3"
                    >
                      <span className="text-secondary">{getDetailLabel(key)}</span>
                      <span className="fw-semibold text-end">{getDetailValue(value)}</span>
                    </div>
                  )
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSelectedResource(null)}
                >
                  {isArabic ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Fhir;
