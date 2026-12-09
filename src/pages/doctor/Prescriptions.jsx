
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { todayISO } from "../../utils/date.js";

function Prescriptions() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const initialPrescriptions = [
    {
      id: 1,
      patient: "أحمد محمد",
      medication: "Paracetamol",
      dosage: "500 mg",
      frequency: "مرتين يومياً",
      duration: "5 أيام",
      date: "2026-12-08",
      status: "Active",
    },
    {
      id: 2,
      patient: "سارة علي",
      medication: "Amoxicillin",
      dosage: "500 mg",
      frequency: "ثلاث مرات يومياً",
      duration: "7 أيام",
      date: "2026-12-07",
      status: "Active",
    },
    {
      id: 3,
      patient: "محمود حسن",
      medication: "Metformin",
      dosage: "850 mg",
      frequency: "مرتين يومياً",
      duration: "30 يوماً",
      date: "2026-12-06",
      status: "Completed",
    },
    {
      id: 4,
      patient: "منى أحمد",
      medication: "فيتامين د",
      dosage: "1000 IU",
      frequency: "مرة واحدة يومياً",
      duration: "14 يوماً",
      date: "2026-12-05",
      status: "Active",
    },
  ];

  const createEmptyForm = () => ({
    patient: "",
    medication: "",
    dosage: "",
    frequency: "",
    duration: "",
    date: todayISO(),
    status: "Active",
  });

  const [prescriptions, setPrescriptions] = useState(initialPrescriptions);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(createEmptyForm);

  const filteredPrescriptions = prescriptions.filter((item) => {
    const matchesSearch =
      item.patient.toLowerCase().includes(search.toLowerCase()) ||
      item.medication.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = prescriptions.filter(
    (item) => item.status === "Active"
  ).length;

  const completedCount = prescriptions.filter(
    (item) => item.status === "Completed"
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
      medication: item.medication,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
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
      !formData.medication.trim() ||
      !formData.dosage.trim() ||
      !formData.frequency.trim() ||
      !formData.duration.trim()
    ) {
      return;
    }

    if (editingId) {
      setPrescriptions((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item
        )
      );
    } else {
      setPrescriptions((prev) => [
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

  const deletePrescription = (id) => {
    const confirmed = window.confirm(
      isArabic
        ? "هل أنت متأكد من حذف هذه الوصفة؟"
        : "Are you sure you want to delete this prescription?"
    );

    if (confirmed) {
      setPrescriptions((prev) =>
        prev.filter((item) => item.id !== id)
      );
    }
  };

  return (
    <div className="doctor-prescriptions">
      <PageHeader
        title={isArabic ? "الوصفات الطبية" : "Prescriptions"}
        subtitle={
          isArabic
            ? "إدارة ومتابعة الوصفات الطبية الخاصة بالمرضى"
            : "Create and manage your patients' prescriptions"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "إجمالي الوصفات" : "Total Prescriptions"}
                </p>
                <h3 className="mb-0">{prescriptions.length}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-prescription2"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "وصفات نشطة" : "Active Prescriptions"}
                </p>
                <h3 className="mb-0">{activeCount}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-capsule"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "وصفات مكتملة" : "Completed Prescriptions"}
                </p>
                <h3 className="mb-0">{completedCount}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-check-circle"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h5 className="mb-1">
              {isArabic ? "جميع الوصفات الطبية" : "All Prescriptions"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "يمكنك إضافة وتعديل ومتابعة الوصفات"
                : "View and manage patient prescriptions"}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
          >
            <i className="bi bi-plus-lg me-2"></i>
            {isArabic ? "إضافة وصفة" : "Add Prescription"}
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
                    ? "ابحث باسم المريض أو الدواء..."
                    : "Search by patient or medication..."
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
              <option value="Active">
                {isArabic ? "نشطة" : "Active"}
              </option>
              <option value="Completed">
                {isArabic ? "مكتملة" : "Completed"}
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
                      ? "تعديل الوصفة"
                      : "Edit Prescription"
                    : isArabic
                      ? "إضافة وصفة جديدة"
                      : "Add New Prescription"}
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
                      {isArabic ? "اسم الدواء" : "Medication"}
                    </label>
                    <input
                      type="text"
                      name="medication"
                      className="form-control"
                      value={formData.medication}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "أدخل اسم الدواء" : "Enter medication"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "الجرعة" : "Dosage"}
                    </label>
                    <input
                      type="text"
                      name="dosage"
                      className="form-control"
                      value={formData.dosage}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "مثال: 500 mg" : "Example: 500 mg"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "عدد مرات الاستخدام" : "Frequency"}
                    </label>
                    <input
                      type="text"
                      name="frequency"
                      className="form-control"
                      value={formData.frequency}
                      onChange={handleChange}
                      placeholder={
                        isArabic
                          ? "مثال: مرتين يومياً"
                          : "Example: Twice a day"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "مدة العلاج" : "Duration"}
                    </label>
                    <input
                      type="text"
                      name="duration"
                      className="form-control"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "مثال: 5 أيام" : "Example: 5 days"
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      {isArabic ? "تاريخ الوصفة" : "Prescription Date"}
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
                      {isArabic ? "الحالة" : "Status"}
                    </label>
                    <select
                      name="status"
                      className="form-select"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="Active">
                        {isArabic ? "نشطة" : "Active"}
                      </option>
                      <option value="Completed">
                        {isArabic ? "مكتملة" : "Completed"}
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
                          ? "حفظ الوصفة"
                          : "Save Prescription"}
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
                <th>{isArabic ? "الدواء" : "Medication"}</th>
                <th>{isArabic ? "الجرعة" : "Dosage"}</th>
                <th>{isArabic ? "التكرار" : "Frequency"}</th>
                <th>{isArabic ? "المدة" : "Duration"}</th>
                <th>{isArabic ? "التاريخ" : "Date"}</th>
                <th>{isArabic ? "الحالة" : "Status"}</th>
                <th>{isArabic ? "الإجراءات" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredPrescriptions.map((item) => (
                <tr key={item.id}>
                  <td className="fw-semibold">{item.patient}</td>
                  <td>{item.medication}</td>
                  <td>{item.dosage}</td>
                  <td>{item.frequency}</td>
                  <td>{item.duration}</td>
                  <td>{item.date}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        item.status === "Active"
                          ? "badge-confirmed"
                          : "badge-cancelled"
                      }`}
                    >
                      {item.status === "Active"
                        ? isArabic
                          ? "نشطة"
                          : "Active"
                        : isArabic
                          ? "مكتملة"
                          : "Completed"}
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
                        onClick={() => deletePrescription(item.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPrescriptions.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-secondary">
                    <i className="bi bi-prescription2 fs-3 d-block mb-2"></i>
                    {isArabic
                      ? "لا توجد وصفات طبية مطابقة"
                      : "No prescriptions found"}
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

export default Prescriptions;
