
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { todayISO } from "../../utils/date.js";

function ClinicalNotes() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const initialNotes = [
    {
      id: 1,
      patient: "أحمد محمد",
      date: "2026-12-08",
      title: "فحص دوري",
      description: "حالة المريض أفضل، وضغط الدم مستقر.",
      doctor: "د. أحمد",
    },
    {
      id: 2,
      patient: "سارة علي",
      date: "2026-12-07",
      title: "زيارة متابعة",
      description: "يشكو المريض من صداع خفيف، ويوصى بالراحة والمتابعة.",
      doctor: "د. أحمد",
    },
    {
      id: 3,
      patient: "محمود حسن",
      date: "2026-12-06",
      title: "متابعة مرض السكري",
      description: "تمت مراجعة مستوى السكر في الدم، مع الاستمرار على العلاج الحالي.",
      doctor: "د. أحمد",
    },
    {
      id: 4,
      patient: "منى أحمد",
      date: "2026-12-05",
      title: "استشارة أولية",
      description: "حضر المريض لإجراء الفحص الأولي والتقييم الطبي.",
      doctor: "د. أحمد",
    },
  ];

  const [notes, setNotes] = useState(initialNotes);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const createEmptyForm = () => ({
    patient: "",
    date: todayISO(),
    title: "",
    description: "",
  });

  const [formData, setFormData] = useState(createEmptyForm);

  const filteredNotes = notes.filter((note) => {
    const searchText = search.toLowerCase();

    return (
      note.patient.toLowerCase().includes(searchText) ||
      note.title.toLowerCase().includes(searchText) ||
      note.description.toLowerCase().includes(searchText)
    );
  });

  const openAddForm = () => {
    setEditingId(null);
    setFormData(createEmptyForm());
    setShowForm(true);
  };

  const openEditForm = (note) => {
    setEditingId(note.id);
    setFormData({
      patient: note.patient,
      date: note.date,
      title: note.title,
      description: note.description,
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

    if (!formData.patient.trim() || !formData.title.trim() || !formData.description.trim()) {
      return;
    }

    if (editingId) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? { ...note, ...formData }
            : note
        )
      );
    } else {
      const newNote = {
        id: Date.now(),
        ...formData,
        doctor: "د. أحمد",
      };

      setNotes((prev) => [newNote, ...prev]);
    }

    setShowForm(false);
    setFormData(createEmptyForm());
    setEditingId(null);
  };

  const deleteNote = (id) => {
    const confirmed = window.confirm(
      isArabic
        ? "هل أنت متأكد من حذف هذه الملاحظة؟"
        : "Are you sure you want to delete this note?"
    );

    if (confirmed) {
      setNotes((prev) => prev.filter((note) => note.id !== id));
    }
  };

  return (
    <div className="clinical-notes-page">
      <PageHeader
        title={isArabic ? "الملاحظات الطبية" : "Clinical Notes"}
        subtitle={
          isArabic
            ? "إدارة ومتابعة الملاحظات الطبية الخاصة بالمرضى"
            : "Manage and review your patients' clinical notes"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "إجمالي الملاحظات" : "Total Notes"}
                </p>
                <h3 className="mb-0">{notes.length}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-journal-medical"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "ملاحظات اليوم" : "Today's Notes"}
                </p>
                <h3 className="mb-0">
                  {
                    notes.filter(
                      (note) =>
                        note.date === new Date().toISOString().split("T")[0]
                    ).length
                  }
                </h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-calendar-check"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "المرضى" : "Patients"}
                </p>
                <h3 className="mb-0">
                  {new Set(notes.map((note) => note.patient)).size}
                </h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-people"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h5 className="mb-1">
              {isArabic ? "جميع الملاحظات" : "All Clinical Notes"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "يمكنك إضافة وتعديل وحذف الملاحظات الطبية"
                : "Add, edit, and manage patient clinical notes"}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
          >
            <i className="bi bi-plus-lg me-2"></i>
            {isArabic ? "إضافة ملاحظة" : "Add New Note"}
          </button>
        </div>

        
        <div className="row mb-4">
          <div className="col-12 col-md-6">
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder={
                  isArabic
                    ? "ابحث باسم المريض أو عنوان الملاحظة..."
                    : "Search by patient name or note title..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        
        {showForm && (
          <div className="card border mb-4">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">
                  {editingId
                    ? isArabic
                      ? "تعديل الملاحظة"
                      : "Edit Clinical Note"
                    : isArabic
                      ? "إضافة ملاحظة جديدة"
                      : "Add New Clinical Note"}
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

                  <div className="col-12">
                    <label className="form-label">
                      {isArabic ? "عنوان الملاحظة" : "Note Title"}
                    </label>
                    <input
                      type="text"
                      name="title"
                      className="form-control"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder={
                        isArabic ? "أدخل عنوان الملاحظة" : "Enter note title"
                      }
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      {isArabic ? "تفاصيل الملاحظة" : "Note Description"}
                    </label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows="4"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder={
                        isArabic
                          ? "اكتب التفاصيل الطبية..."
                          : "Write clinical note details..."
                      }
                      required
                    ></textarea>
                  </div>

                  <div className="col-12 d-flex gap-2 justify-content-end">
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
                          ? "إضافة الملاحظة"
                          : "Save Note"}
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
                <th>{isArabic ? "عنوان الملاحظة" : "Note Title"}</th>
                <th>{isArabic ? "التاريخ" : "Date"}</th>
                <th>{isArabic ? "الطبيب" : "Doctor"}</th>
                <th>{isArabic ? "الإجراءات" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredNotes.map((note) => (
                <tr key={note.id}>
                  <td className="fw-semibold">{note.patient}</td>

                  <td>
                    <div className="fw-semibold">{note.title}</div>
                    <small className="text-secondary">
                      {note.description}
                    </small>
                  </td>

                  <td>{note.date}</td>

                  <td>{note.doctor}</td>

                  <td>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        title={isArabic ? "تعديل" : "Edit"}
                        onClick={() => openEditForm(note)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        title={isArabic ? "حذف" : "Delete"}
                        onClick={() => deleteNote(note.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredNotes.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-secondary">
                    <i className="bi bi-journal-x fs-3 d-block mb-2"></i>
                    {isArabic
                      ? "لا توجد ملاحظات مطابقة للبحث"
                      : "No clinical notes found"}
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

export default ClinicalNotes;
