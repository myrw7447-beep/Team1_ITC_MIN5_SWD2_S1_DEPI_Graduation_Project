
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { todayISO } from "../../utils/date.js";

function LabResults() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const initialResults = [
    {
      id: 1,
      patient: "أحمد محمد",
      testName: "صورة دم كاملة (CBC)",
      result: "Normal",
      value: "ضمن المعدل الطبيعي",
      date: "2026-12-08",
      status: "Completed",
    },
    {
      id: 2,
      patient: "سارة علي",
      testName: "سكر الدم",
      result: "High",
      value: "145 mg/dL",
      date: "2026-12-07",
      status: "Completed",
    },
    {
      id: 3,
      patient: "محمود حسن",
      testName: "تحليل الدهون",
      result: "Normal",
      value: "ضمن المعدل الطبيعي",
      date: "2026-12-06",
      status: "Completed",
    },
    {
      id: 4,
      patient: "منى أحمد",
      testName: "فيتامين د",
      result: "Pending",
      value: "غير متاح",
      date: "2026-12-08",
      status: "Pending",
    },
  ];

  const createEmptyForm = () => ({
    patient: "",
    testName: "",
    result: "Normal",
    value: "",
    date: todayISO(),
    status: "Completed",
  });

  const [results, setResults] = useState(initialResults);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(createEmptyForm);

  const filteredResults = results.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      item.patient.toLowerCase().includes(searchText) ||
      item.testName.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const completedCount = results.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = results.filter(
    (item) => item.status === "Pending"
  ).length;

  const openAddForm = () => {
    setEditingId(null);
    setFormData(createEmptyForm());
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setFormData({
      patient: item.patient,
      testName: item.testName,
      result: item.result,
      value: item.value,
      date: item.date,
      status: item.status,
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.patient.trim() ||
      !formData.testName.trim() ||
      !formData.value.trim()
    ) {
      return;
    }

    if (editingId) {
      setResults((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item
        )
      );
    } else {
      setResults((prev) => [
        {
          id: Date.now(),
          ...formData,
        },
        ...prev,
      ]);
    }

    setShowForm(false);
    setEditingId(null);
    setFormData(createEmptyForm());
  };

  const deleteResult = (id) => {
    const confirmed = window.confirm(
      isArabic
        ? "هل أنت متأكد من حذف نتيجة التحليل؟"
        : "Are you sure you want to delete this lab result?"
    );

    if (confirmed) {
      setResults((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const getResultBadge = (result) => {
    if (result === "Normal") {
      return "badge-confirmed";
    }

    if (result === "High") {
      return "badge-cancelled";
    }

    return "badge-pending";
  };

  return (
    <div className="doctor-lab-results">
      <PageHeader
        title={isArabic ? "نتائج التحاليل" : "Lab Results"}
        subtitle={
          isArabic
            ? "عرض ومتابعة نتائج التحاليل الطبية للمرضى"
            : "Review and manage your patients' laboratory results"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "إجمالي التحاليل" : "Total Tests"}
                </p>
                <h3 className="mb-0">{results.length}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-clipboard2-pulse"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "تحاليل مكتملة" : "Completed Tests"}
                </p>
                <h3 className="mb-0">{completedCount}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-check-circle"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "تحاليل قيد الانتظار" : "Pending Tests"}
                </p>
                <h3 className="mb-0">{pendingCount}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-clock-history"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h5 className="mb-1">
              {isArabic ? "جميع نتائج التحاليل" : "All Lab Results"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "إدارة ومتابعة نتائج التحاليل الخاصة بالمرضى"
                : "View and manage laboratory test results"}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
          >
            <i className="bi bi-plus-lg me-2"></i>
            {isArabic ? "إضافة نتيجة" : "Add Lab Result"}
          </button>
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
                placeholder={
                  isArabic
                    ? "ابحث باسم المريض أو التحليل..."
                    : "Search by patient or test name..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-lg-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">
                {isArabic ? "كل الحالات" : "All Statuses"}
              </option>
              <option value="Completed">
                {isArabic ? "مكتملة" : "Completed"}
              </option>
              <option value="Pending">
                {isArabic ? "قيد الانتظار" : "Pending"}
              </option>
            </select>
          </div>
        </div>

        
        {showForm && (
          <div className="card border mb-4">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">
                  {editingId
                    ? isArabic
                      ? "تعديل نتيجة التحليل"
                      : "Edit Lab Result"
                    : isArabic
                      ? "إضافة نتيجة تحليل"
                      : "Add Lab Result"}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowForm(false)}
                  aria-label="Close"
                ></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "اسم المريض" : "Patient Name"}
                    </label>
                    <input
                      type="text"
                      name="patient"
                      className="form-control"
                      value={formData.patient}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "أدخل اسم المريض" : "Enter patient name"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "اسم التحليل" : "Test Name"}
                    </label>
                    <input
                      type="text"
                      name="testName"
                      className="form-control"
                      value={formData.testName}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "أدخل اسم التحليل" : "Enter test name"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "النتيجة" : "Result"}
                    </label>
                    <select
                      name="result"
                      className="form-select"
                      value={formData.result}
                      onChange={handleChange}
                    >
                      <option value="Normal">
                        {isArabic ? "طبيعي" : "Normal"}
                      </option>
                      <option value="High">
                        {isArabic ? "مرتفع" : "High"}
                      </option>
                      <option value="Low">
                        {isArabic ? "منخفض" : "Low"}
                      </option>
                      <option value="Pending">
                        {isArabic ? "قيد الانتظار" : "Pending"}
                      </option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "القيمة أو التفاصيل" : "Value / Details"}
                    </label>
                    <input
                      type="text"
                      name="value"
                      className="form-control"
                      value={formData.value}
                      onChange={handleChange}
                      placeholder={
                        isArabic
                          ? "أدخل القيمة أو التفاصيل"
                          : "Enter value or details"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "التاريخ" : "Date"}
                    </label>
                    <input
                      type="date"
                      name="date"
                      className="form-control"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "حالة التحليل" : "Test Status"}
                    </label>
                    <select
                      name="status"
                      className="form-select"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="Completed">
                        {isArabic ? "مكتمل" : "Completed"}
                      </option>
                      <option value="Pending">
                        {isArabic ? "قيد الانتظار" : "Pending"}
                      </option>
                    </select>
                  </div>

                  <div className="col-12 d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-light border"
                      onClick={() => setShowForm(false)}
                    >
                      {isArabic ? "إلغاء" : "Cancel"}
                    </button>

                    <button type="submit" className="btn btn-primary">
                      <i className="bi bi-check-lg me-2"></i>
                      {editingId
                        ? isArabic
                          ? "حفظ التعديلات"
                          : "Save Changes"
                        : isArabic
                          ? "حفظ النتيجة"
                          : "Save Result"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>{isArabic ? "المريض" : "Patient"}</th>
                <th>{isArabic ? "اسم التحليل" : "Test Name"}</th>
                <th>{isArabic ? "النتيجة" : "Result"}</th>
                <th>{isArabic ? "القيمة" : "Value"}</th>
                <th>{isArabic ? "التاريخ" : "Date"}</th>
                <th>{isArabic ? "الحالة" : "Status"}</th>
                <th>{isArabic ? "الإجراءات" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredResults.map((item) => (
                <tr key={item.id}>
                  <td className="fw-semibold">{item.patient}</td>
                  <td>{item.testName}</td>

                  <td>
                    <span
                      className={`status-badge ${getResultBadge(item.result)}`}
                    >
                      {item.result === "Normal"
                        ? isArabic
                          ? "طبيعي"
                          : "Normal"
                        : item.result === "High"
                          ? isArabic
                            ? "مرتفع"
                            : "High"
                          : item.result === "Low"
                            ? isArabic
                              ? "منخفض"
                              : "Low"
                            : isArabic
                              ? "قيد الانتظار"
                              : "Pending"}
                    </span>
                  </td>

                  <td>{item.value}</td>
                  <td>{item.date}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        item.status === "Completed"
                          ? "badge-confirmed"
                          : "badge-pending"
                      }`}
                    >
                      {item.status === "Completed"
                        ? isArabic
                          ? "مكتمل"
                          : "Completed"
                        : isArabic
                          ? "قيد الانتظار"
                          : "Pending"}
                    </span>
                  </td>

                  <td>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        title={isArabic ? "تعديل" : "Edit"}
                        onClick={() => openEditForm(item)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        title={isArabic ? "حذف" : "Delete"}
                        onClick={() => deleteResult(item.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredResults.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-secondary">
                    <i className="bi bi-clipboard-x fs-3 d-block mb-2"></i>
                    {isArabic
                      ? "لا توجد نتائج تحاليل مطابقة"
                      : "No lab results found"}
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

export default LabResults;
