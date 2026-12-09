import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { doctorPatients } from "../../data/doctorPatients.js";

function Patients() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const patients = doctorPatients;
  const i = isArabic ? 0 : 1;

  const query = search.trim().toLowerCase();

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      !query ||
      patient.name.join(" ").toLowerCase().includes(query) ||
      patient.phone.includes(query) ||
      patient.condition.join(" ").toLowerCase().includes(query);

    const matchesFilter = filter === "All" || patient.status === filter;

    return matchesSearch && matchesFilter;
  });

  const activeCount = patients.filter(
    (patient) => patient.status === "Active"
  ).length;

  const inactiveCount = patients.filter(
    (patient) => patient.status === "Inactive"
  ).length;

  const chronicCount = patients.filter((patient) => patient.chronic).length;

  return (
    <div className="doctor-patients">
      <PageHeader
        title={isArabic ? "المرضى" : "Patients"}
        subtitle={
          isArabic
            ? "عرض ومتابعة بيانات المرضى"
            : "View and manage your patients"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "إجمالي المرضى" : "Total Patients"}
              </span>
              <i className="bi bi-people text-primary fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{patients.length}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "مرضى نشطون" : "Active Patients"}
              </span>
              <i className="bi bi-person-check text-success fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{activeCount}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "حالات مزمنة" : "Chronic Cases"}
              </span>
              <i className="bi bi-heart-pulse text-danger fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{chronicCount}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "مرضى غير نشطين" : "Inactive Patients"}
              </span>
              <i className="bi bi-person-dash text-secondary fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{inactiveCount}</h3>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4 mb-4">
        <div className="row g-3">
          <div className="col-12 col-lg-8">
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
                    ? "ابحث بالاسم أو الهاتف أو الحالة..."
                    : "Search by name, phone or condition..."
                }
              />
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <select
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">
                {isArabic ? "كل المرضى" : "All Patients"}
              </option>
              <option value="Active">
                {isArabic ? "نشط" : "Active"}
              </option>
              <option value="Inactive">
                {isArabic ? "غير نشط" : "Inactive"}
              </option>
            </select>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="mb-1">
              {isArabic ? "قائمة المرضى" : "Patients List"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? `${filteredPatients.length} مريض`
                : `${filteredPatients.length} patients`}
            </p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>{isArabic ? "اسم المريض" : "Patient Name"}</th>
                <th>{isArabic ? "العمر" : "Age"}</th>
                <th>{isArabic ? "النوع" : "Gender"}</th>
                <th>{isArabic ? "رقم الهاتف" : "Phone"}</th>
                <th>{isArabic ? "الحالة الصحية" : "Condition"}</th>
                <th>{isArabic ? "آخر زيارة" : "Last Visit"}</th>
                <th>{isArabic ? "الحالة" : "Status"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="fw-semibold">
                      <Link
                        to={`/doctor/patients/${patient.id}`}
                        className="text-decoration-none"
                      >
                        {patient.name[i]}
                      </Link>
                    </td>
                    <td>{patient.age}</td>
                    <td>
                      {isArabic
                        ? patient.gender === "Male"
                          ? "ذكر"
                          : "أنثى"
                        : patient.gender}
                    </td>
                    <td>{patient.phone}</td>
                    <td>{patient.condition[i]}</td>
                    <td>{patient.lastVisit}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          patient.status === "Active"
                            ? "badge-confirmed"
                            : "badge-cancelled"
                        }`}
                      >
                        {isArabic
                          ? patient.status === "Active"
                            ? "نشط"
                            : "غير نشط"
                          : patient.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-4 text-secondary"
                  >
                    {isArabic
                      ? "لا يوجد مرضى مطابقون للبحث"
                      : "No matching patients found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Patients;
