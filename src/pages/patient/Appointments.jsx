import { useState, useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import "../../styles/patient-pages.css";

const STORAGE_KEY = 'shifa_patient_appointments'

const doctors = [
  'Dr. Ahmed Mohamed',
  'Dr. Sara Ali',
  'Dr. Mahmoud Mohamed Mostafa',
  'Dr. Asem Mohamed Ali',
  'Dr. Ahmed Ramadan Mostafa',
  'Dr. Mohamed Hassan',
  'Dr. Nour Ahmed',
  'Dr. Omar Ali',
]

const clinics = {
  Cardiology: 'Heart Clinic',
  Dermatology: 'Skin Care Clinic',
  Pediatrics: 'Children Clinic',
  Dentistry: 'Dental Clinic',
  Orthopedics: 'Orthopedic Clinic',
}

const specialtiesArabic = {
  Cardiology: 'أمراض القلب',
  Dermatology: 'الأمراض الجلدية',
  Pediatrics: 'طب الأطفال',
  Dentistry: 'طب الأسنان',
  Orthopedics: 'العظام',
}

function getSavedAppointments() {
  try {
    const savedAppointments = localStorage.getItem(STORAGE_KEY)

    if (savedAppointments !== null) {
      const parsedAppointments = JSON.parse(savedAppointments)

      if (Array.isArray(parsedAppointments)) {
        return parsedAppointments
      }
    }
  } catch (error) {
    console.error('Error loading appointments:', error)
  }

  return [
    {
      id: 1,
      doctor: 'Dr. Ahmed Mohamed',
      specialty: 'Cardiology',
      date: '2026-12-10',
      time: '10:00',
      location: 'Heart Clinic',
      status: 'Confirmed',
    },
    {
      id: 2,
      doctor: 'Dr. Sara Ali',
      specialty: 'Dermatology',
      date: '2026-12-15',
      time: '13:30',
      location: 'Skin Care Clinic',
      status: 'Pending',
    },
  ]
}

function Appointments() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const [appointments, setAppointments] = useState(getSavedAppointments)

  const [showModal, setShowModal] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const [formData, setFormData] = useState({
    specialty: '',
    doctor: '',
    date: '',
    time: '',
  })

  // Save appointments automatically
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appointments)
      )
    } catch (error) {
      console.error('Error saving appointments:', error)
    }
  }, [appointments])

  // Add New Appointment
  function handleSubmit(event) {
    event.preventDefault()

    const newAppointment = {
      id: Date.now(),
      doctor: formData.doctor,
      specialty: formData.specialty,
      date: formData.date,
      time: formData.time,
      location: clinics[formData.specialty],
      status: 'Pending',
    }

    setAppointments((currentAppointments) => [
      ...currentAppointments,
      newAppointment,
    ])

    setFormData({
      specialty: '',
      doctor: '',
      date: '',
      time: '',
    })

    setShowModal(false)
  }

  // Open Confirmation
  function openConfirmation(type, id) {
    setConfirmation({ type, id })
  }

  // Confirm Cancel or Delete
  function handleConfirmation() {
    if (!confirmation) return

    if (confirmation.type === 'cancel') {
      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment.id === confirmation.id
            ? { ...appointment, status: 'Cancelled' }
            : appointment
        )
      )
    }

    if (confirmation.type === 'delete') {
      setAppointments((currentAppointments) =>
        currentAppointments.filter(
          (appointment) => appointment.id !== confirmation.id
        )
      )
    }

    setConfirmation(null)
  }

  // Format Date
  function formatDate(date) {
    if (!date) return ''

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      isArabic ? 'ar-EG' : 'en-GB',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  // Format Time
  function formatTime(time) {
    if (!time) return ''

    const [hours, minutes] = time.split(':')
    const hour = Number(hours)
    const period = hour >= 12 ? 'PM' : 'AM'
    const formattedHour = hour % 12 || 12

    return `${String(formattedHour).padStart(2, '0')}:${minutes} ${period}`
  }

  const confirmedCount = appointments.filter(
    (item) => item.status === 'Confirmed'
  ).length

  const confirmationText = confirmation?.type === 'cancel'
    ? {
        title: isArabic ? 'إلغاء الموعد؟' : 'Cancel Appointment?',
        message: isArabic
          ? 'هل أنت متأكد أنك تريد إلغاء هذا الموعد؟'
          : 'Are you sure you want to cancel this appointment?',
        confirm: isArabic ? 'نعم، إلغاء الموعد' : 'Yes, Cancel',
        cancel: isArabic ? 'رجوع' : 'Go Back',
      }
    : {
        title: isArabic ? 'حذف الموعد نهائيًا؟' : 'Delete Appointment?',
        message: isArabic
          ? 'سيتم حذف الموعد نهائيًا من السجل. هل تريد المتابعة؟'
          : 'This appointment will be permanently removed. Continue?',
        confirm: isArabic ? 'نعم، احذف' : 'Yes, Delete',
        cancel: isArabic ? 'رجوع' : 'Go Back',
      }

  return (
    <div className="patient-page appointments-page" dir={dir} data-bs-theme={theme}>

      {/* Page Header */}

      <header className="appointments-header">

        <div>
          <h1>
            {isArabic ? 'مواعيدي الطبية' : 'My Appointments'}
          </h1>

          <p>
            {isArabic
              ? 'تابع مواعيدك الطبية القادمة'
              : 'Manage your upcoming medical appointments'}
          </p>
        </div>

        <button
          className="add-appointment-btn"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {isArabic ? 'احجز موعد جديد' : 'Book New Appointment'}
        </button>

      </header>

      {/* Summary */}

      <section className="appointments-summary">

        <div className="appointment-summary-card">
          <i className="bi bi-calendar3" aria-hidden="true" />

          <div>
            <h3>{appointments.length}</h3>
            <p>
              {isArabic ? 'إجمالي المواعيد' : 'Total Appointments'}
            </p>
          </div>
        </div>

        <div className="appointment-summary-card">
          <i className="bi bi-clock" aria-hidden="true" />

          <div>
            <h3>{confirmedCount}</h3>
            <p>
              {isArabic ? 'المواعيد المؤكدة' : 'Confirmed Appointments'}
            </p>
          </div>
        </div>

      </section>

      {/* Appointments List */}

      <section className="appointments-list">

        <h2>
          {isArabic ? 'المواعيد القادمة' : 'Upcoming Appointments'}
        </h2>

        {appointments.length === 0 && (
          <div className="appointments-empty">
            {isArabic
              ? 'لا توجد مواعيد حاليًا'
              : 'There are no appointments'}
          </div>
        )}

        {appointments.map((appointment) => (

          <div className="appointment-card" key={appointment.id}>

            <div className="appointment-date-icon">
              <i className="bi bi-calendar3" aria-hidden="true" />
            </div>

            <div className="appointment-details">

              <h3>{appointment.doctor}</h3>

              <p className="appointment-specialty">
                <i className="bi bi-person-badge" aria-hidden="true" />

                {isArabic
                  ? specialtiesArabic[appointment.specialty]
                  : appointment.specialty}
              </p>

              <div className="appointment-meta">

                <span>
                  <i className="bi bi-calendar3" aria-hidden="true" />
                  {formatDate(appointment.date)}
                </span>

                <span>
                  <i className="bi bi-clock" aria-hidden="true" />
                  {formatTime(appointment.time)}
                </span>

                <span>
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  {appointment.location}
                </span>

              </div>

            </div>

            <div className="appointment-actions">

              <span
                className={`appointment-status ${
                  appointment.status === 'Confirmed'
                    ? 'confirmed'
                    : appointment.status === 'Cancelled'
                      ? 'cancelled'
                      : 'pending'
                }`}
              >
                {isArabic
                  ? appointment.status === 'Confirmed'
                    ? 'مؤكد'
                    : appointment.status === 'Cancelled'
                      ? 'ملغي'
                      : 'قيد الانتظار'
                  : appointment.status}
              </span>

              {appointment.status !== 'Cancelled' ? (

                <button
                  className="cancel-booking-btn"
                  onClick={() =>
                    openConfirmation('cancel', appointment.id)
                  }
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                  {isArabic ? 'إلغاء الحجز' : 'Cancel'}
                </button>

              ) : (

                <button
                  className="delete-booking-btn"
                  onClick={() =>
                    openConfirmation('delete', appointment.id)
                  }
                >
                  <i className="bi bi-trash3" aria-hidden="true" />
                  {isArabic ? 'حذف الموعد' : 'Delete'}
                </button>

              )}

            </div>

          </div>

        ))}

      </section>

      {/* Booking Modal */}

      {showModal && (

        <div
          className="appointment-modal-overlay"
          onClick={() => setShowModal(false)}
        >

          <div
            className="appointment-modal"
            dir={isArabic ? 'rtl' : 'ltr'}
            onClick={(event) => event.stopPropagation()}
          >

            <div className="appointment-modal-header">

              <div>
                <h2>
                  {isArabic ? 'حجز موعد جديد' : 'Book New Appointment'}
                </h2>

                <p>
                  {isArabic
                    ? 'أدخل بيانات الموعد الطبي'
                    : 'Enter your appointment details'}
                </p>
              </div>

              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setShowModal(false)}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {/* Specialty */}

              <div className="appointment-form-group">

                <label>
                  {isArabic ? 'التخصص الطبي' : 'Medical Specialty'}
                </label>

                <select
                  value={formData.specialty}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      specialty: event.target.value,
                      doctor: '',
                    })
                  }
                  required
                >
                  <option value="">
                    {isArabic ? 'اختر التخصص' : 'Select Specialty'}
                  </option>

                  <option value="Cardiology">
                    {isArabic ? 'أمراض القلب' : 'Cardiology'}
                  </option>

                  <option value="Dermatology">
                    {isArabic ? 'الأمراض الجلدية' : 'Dermatology'}
                  </option>

                  <option value="Pediatrics">
                    {isArabic ? 'طب الأطفال' : 'Pediatrics'}
                  </option>

                  <option value="Dentistry">
                    {isArabic ? 'طب الأسنان' : 'Dentistry'}
                  </option>

                  <option value="Orthopedics">
                    {isArabic ? 'العظام' : 'Orthopedics'}
                  </option>

                </select>

              </div>

              {/* Doctor */}

              <div className="appointment-form-group">

                <label>
                  {isArabic ? 'الطبيب' : 'Doctor'}
                </label>

                <select
                  value={formData.doctor}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      doctor: event.target.value,
                    })
                  }
                  required
                >
                  <option value="">
                    {isArabic ? 'اختر الطبيب' : 'Select Doctor'}
                  </option>

                  {doctors.map((doctor) => (
                    <option key={doctor} value={doctor}>
                      {doctor}
                    </option>
                  ))}

                </select>

              </div>

              {/* Date and Time */}

              <div className="appointment-form-row">

                <div className="appointment-form-group">
                  <label>
                    {isArabic ? 'تاريخ الموعد' : 'Appointment Date'}
                  </label>

                  <input
                    type="date"
                    min={new Date().toLocaleDateString('en-CA')}
                    value={formData.date}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        date: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="appointment-form-group">
                  <label>
                    {isArabic ? 'وقت الموعد' : 'Appointment Time'}
                  </label>

                  <input
                    type="time"
                    value={formData.time}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        time: event.target.value,
                      })
                    }
                    required
                  />
                </div>

              </div>

              <div className="appointment-form-actions">

                <button
                  type="button"
                  className="cancel-appointment-btn"
                  onClick={() => setShowModal(false)}
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </button>

                <button
                  type="submit"
                  className="confirm-appointment-btn"
                >
                  {isArabic ? 'تأكيد الحجز' : 'Confirm Booking'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Confirmation Modal */}

      {confirmation && (

        <div
          className="appointment-confirm-overlay"
          onClick={() => setConfirmation(null)}
        >

          <div
            className="appointment-confirm-modal"
            dir={isArabic ? 'rtl' : 'ltr'}
            onClick={(event) => event.stopPropagation()}
          >

            <div className={`confirm-icon ${
              confirmation.type === 'delete' ? 'delete-icon' : ''
            }`}>
              <i className="bi bi-exclamation-triangle" aria-hidden="true" />
            </div>

            <h2>{confirmationText.title}</h2>

            <p>{confirmationText.message}</p>

            <div className="confirm-modal-actions">

              <button
                className="confirm-back-btn"
                onClick={() => setConfirmation(null)}
              >
                {confirmationText.cancel}
              </button>

              <button
                className={`confirm-action-btn ${
                  confirmation.type === 'delete' ? 'delete-action' : ''
                }`}
                onClick={handleConfirmation}
              >
                {confirmationText.confirm}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

export default Appointments
