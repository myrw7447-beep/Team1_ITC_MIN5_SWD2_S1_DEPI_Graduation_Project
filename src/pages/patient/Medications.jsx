import { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import "../../styles/patient-pages.css";

const STORAGE_KEY = 'shifa_patient_medications'

const initialMedications = [
  {
    id: 1,
    name: 'Panadol',
    dosage: '500 mg',
    frequency: 'Twice daily',
    time: '09:00 AM - 09:00 PM',
    startDate: '2026-12-01',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Vitamin D',
    dosage: '1000 IU',
    frequency: 'Once daily',
    time: '10:00 AM',
    startDate: '2026-12-01',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Omega 3',
    dosage: '1000 mg',
    frequency: 'Once daily',
    time: '08:00 PM',
    startDate: '2026-12-01',
    status: 'Stopped',
  },
]

function getSavedMedications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Error loading medications:', error)
  }

  return initialMedications
}

function Medications() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const [medications, setMedications] = useState(getSavedMedications)
  const [showModal, setShowModal] = useState(false)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedMedicationId, setSelectedMedicationId] = useState(null)

  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    time: '',
    startDate: '',
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(medications))
  }, [medications])

  const activeCount = medications.filter(
    (med) => med.status === 'Active'
  ).length

  const stoppedCount = medications.filter(
    (med) => med.status === 'Stopped'
  ).length

  const handleChange = (e) => {
    const { name, value } = e.target

    setNewMedication((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!newMedication.name.trim() || !newMedication.dosage.trim()) {
      return
    }

    const medication = {
      id: Date.now(),
      ...newMedication,
      status: 'Active',
    }

    setMedications((prev) => [medication, ...prev])

    setNewMedication({
      name: '',
      dosage: '',
      frequency: 'Once daily',
      time: '',
      startDate: '',
    })

    setShowModal(false)
  }

  const toggleStatus = (id) => {
    setMedications((prev) =>
      prev.map((med) =>
        med.id === id
          ? {
              ...med,
              status: med.status === 'Active' ? 'Stopped' : 'Active',
            }
          : med
      )
    )
  }

  // Open delete confirmation
  const deleteMedication = (id) => {
    setSelectedMedicationId(id)
    setShowDeleteModal(true)
  }

  // Confirm medication deletion
  const confirmDeleteMedication = () => {
    setMedications((prev) =>
      prev.filter((med) => med.id !== selectedMedicationId)
    )

    setShowDeleteModal(false)
    setSelectedMedicationId(null)
  }

  // Cancel medication deletion
  const cancelDeleteMedication = () => {
    setShowDeleteModal(false)
    setSelectedMedicationId(null)
  }

  return (
    <div className="patient-page medications-page" dir={dir} data-bs-theme={theme}>

      {/* Page Header */}

      <div className="medications-header">
        <div>
          <h2>
            <i className="bi bi-capsule-pill" aria-hidden="true" />
            {isArabic ? ' الأدوية الخاصة بي' : ' My Medications'}
          </h2>

          <p>
            {isArabic
              ? 'تابع أدويتك وجرعاتك ومواعيد تناولها'
              : 'Manage your medications, doses and schedules'}
          </p>
        </div>

        <button
          className="add-medication-btn"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {isArabic ? ' إضافة دواء' : ' Add Medication'}
        </button>
      </div>

      {/* Summary Cards */}

      <div className="medications-summary">

        <div className="med-summary-card">
          <i className="bi bi-capsule" aria-hidden="true" />
          <div>
            <h3>{medications.length}</h3>
            <p>{isArabic ? 'إجمالي الأدوية' : 'Total Medications'}</p>
          </div>
        </div>

        <div className="med-summary-card active-summary">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          <div>
            <h3>{activeCount}</h3>
            <p>{isArabic ? 'أدوية مستمرة' : 'Active Medications'}</p>
          </div>
        </div>

        <div className="med-summary-card stopped-summary">
          <i className="bi bi-pause-circle" aria-hidden="true" />
          <div>
            <h3>{stoppedCount}</h3>
            <p>{isArabic ? 'أدوية متوقفة' : 'Stopped Medications'}</p>
          </div>
        </div>

      </div>

      {/* Medications List */}

      <div className="medications-list">

        {medications.length === 0 ? (
          <div className="medications-empty">
            <i className="bi bi-capsule-pill" aria-hidden="true" />

            <h3>
              {isArabic ? 'لا توجد أدوية حاليًا' : 'No medications yet'}
            </h3>

            <p>
              {isArabic
                ? 'اضغط على إضافة دواء لإضافة أول دواء'
                : 'Click Add Medication to add your first medication'}
            </p>
          </div>
        ) : (
          medications.map((med) => (
            <div className="medication-card" key={med.id}>

              <div className="medication-card-top">

                <div className="medication-icon">
                  <i className="bi bi-capsule-pill" aria-hidden="true" />
                </div>

                <div className="medication-title">
                  <h3>{med.name}</h3>
                  <span>{med.dosage}</span>
                </div>

                <span
                  className={`medication-status ${
                    med.status === 'Active'
                      ? 'status-active'
                      : 'status-stopped'
                  }`}
                >
                  {med.status === 'Active'
                    ? isArabic ? 'مستمر' : 'Active'
                    : isArabic ? 'متوقف' : 'Stopped'}
                </span>

              </div>

              <div className="medication-details">

                <div>
                  <i className="bi bi-calendar3" aria-hidden="true" />
                  <span>
                    {isArabic ? 'التكرار: ' : 'Frequency: '}
                    {med.frequency}
                  </span>
                </div>

                <div>
                  <i className="bi bi-clock" aria-hidden="true" />
                  <span>
                    {isArabic ? 'المواعيد: ' : 'Schedule: '}
                    {med.time || (isArabic ? 'غير محدد' : 'Not specified')}
                  </span>
                </div>

                <div>
                  <i className="bi bi-calendar3" aria-hidden="true" />
                  <span>
                    {isArabic ? 'تاريخ البداية: ' : 'Start date: '}
                    {med.startDate || '-'}
                  </span>
                </div>

              </div>

              <div className="medication-actions">

                <button
                  className="toggle-medication-btn"
                  onClick={() => toggleStatus(med.id)}
                >
                  {med.status === 'Active'
                    ? isArabic ? 'إيقاف الدواء' : 'Stop Medication'
                    : isArabic ? 'تفعيل الدواء' : 'Activate Medication'}
                </button>

                <button
                  className="delete-medication-btn"
                  onClick={() => deleteMedication(med.id)}
                  title={isArabic ? 'حذف الدواء' : 'Delete medication'}
                >
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>

              </div>

            </div>
          ))
        )}

      </div>

      {/* Add Medication Modal */}

      {showModal && (
        <div className="medication-modal-overlay">
          <div className="medication-modal">

            <div className="medication-modal-header">
              <h3>
                {isArabic ? 'إضافة دواء جديد' : 'Add New Medication'}
              </h3>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>
                {isArabic ? 'اسم الدواء' : 'Medication Name'}
              </label>

              <input
                type="text"
                name="name"
                value={newMedication.name}
                onChange={handleChange}
                placeholder={isArabic ? 'اكتب اسم الدواء' : 'Enter medication name'}
                required
              />

              <label>
                {isArabic ? 'الجرعة' : 'Dosage'}
              </label>

              <input
                type="text"
                name="dosage"
                value={newMedication.dosage}
                onChange={handleChange}
                placeholder="e.g. 500 mg"
                required
              />

              <label>
                {isArabic ? 'عدد مرات الاستخدام' : 'Frequency'}
              </label>

              <select
                name="frequency"
                value={newMedication.frequency}
                onChange={handleChange}
              >
                <option value="Once daily">Once daily</option>
                <option value="Twice daily">Twice daily</option>
                <option value="Three times daily">Three times daily</option>
                <option value="As needed">As needed</option>
              </select>

              <label>
                {isArabic ? 'مواعيد تناول الدواء' : 'Medication Schedule'}
              </label>

              <input
                type="text"
                name="time"
                value={newMedication.time}
                onChange={handleChange}
                placeholder="e.g. 09:00 AM"
              />

              <label>
                {isArabic ? 'تاريخ بداية الدواء' : 'Start Date'}
              </label>

              <input
                type="date"
                name="startDate"
                value={newMedication.startDate}
                onChange={handleChange}
              />

              <div className="medication-modal-actions">

                <button type="submit" className="save-medication-btn">
                  {isArabic ? 'حفظ الدواء' : 'Save Medication'}
                </button>

                <button
                  type="button"
                  className="cancel-medication-btn"
                  onClick={() => setShowModal(false)}
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}

      {showDeleteModal && (
        <div className="medication-delete-overlay">
          <div className="medication-delete-modal">

            <div className="medication-delete-icon">
              <i className="bi bi-trash" aria-hidden="true" />
            </div>

            <h3>
              {isArabic
                ? 'تأكيد حذف الدواء'
                : 'Confirm Medication Deletion'}
            </h3>

            <p>
              {isArabic
                ? 'هل أنت متأكد أنك تريد حذف هذا الدواء؟'
                : 'Are you sure you want to delete this medication?'}
            </p>

            <div className="medication-delete-actions">

              <button
                className="medication-delete-cancel"
                onClick={cancelDeleteMedication}
              >
                {isArabic ? 'رجوع' : 'Cancel'}
              </button>

              <button
                className="medication-delete-confirm"
                onClick={confirmDeleteMedication}
              >
                {isArabic ? 'نعم، احذف' : 'Yes, Delete'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default Medications
