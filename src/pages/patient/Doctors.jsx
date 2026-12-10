
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'
import "../../styles/patient/Doctors.css";

function Doctors() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";


  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('all')
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [appointments, setAppointments] = useState([])


const doctors = [
  // Cardiology - أمراض القلب
  {
    id: 1,
    name: isArabic ? 'د. أحمد محمد' : 'Dr. Ahmed Mohamed',
    specialty: 'cardiology',
    specialtyName: isArabic ? 'أمراض القلب' : 'Cardiology',
    experience: isArabic ? '12 سنة خبرة' : '12 years experience',
    rating: '4.9',
    reviews: 120,
    price: isArabic ? '300 جنيه' : 'EGP 300',
    initials: 'AM',
  },
  {
    id: 7,
    name: isArabic ? 'د. محمود محمد مصطفى' : 'Dr. Mahmoud Mohamed Mostafa',
    specialty: 'cardiology',
    specialtyName: isArabic ? 'أمراض القلب' : 'Cardiology',
    experience: isArabic ? '10 سنوات خبرة' : '10 years experience',
    rating: '4.8',
    reviews: 90,
    price: isArabic ? '300 جنيه' : 'EGP 300',
    initials: 'MM',
  },
  {
    id: 8,
    name: isArabic ? 'د. عاصم محمد علي' : 'Dr. Assem Mohamed Ali',
    specialty: 'cardiology',
    specialtyName: isArabic ? 'أمراض القلب' : 'Cardiology',
    experience: isArabic ? '8 سنوات خبرة' : '8 years experience',
    rating: '4.7',
    reviews: 85,
    price: isArabic ? '280 جنيه' : 'EGP 280',
    initials: 'AA',
  },
  {
    id: 5,
    name: isArabic ? 'د. كريم يوسف' : 'Dr. Karim Youssef',
    specialty: 'cardiology',
    specialtyName: isArabic ? 'أمراض القلب' : 'Cardiology',
    experience: isArabic ? '15 سنة خبرة' : '15 years experience',
    rating: '4.8',
    reviews: 140,
    price: isArabic ? '350 جنيه' : 'EGP 350',
    initials: 'KY',
  },

  // Dermatology - الأمراض الجلدية
  {
    id: 2,
    name: isArabic ? 'د. سارة علي' : 'Dr. Sara Ali',
    specialty: 'dermatology',
    specialtyName: isArabic ? 'الأمراض الجلدية' : 'Dermatology',
    experience: isArabic ? '8 سنوات خبرة' : '8 years experience',
    rating: '4.8',
    reviews: 95,
    price: isArabic ? '250 جنيه' : 'EGP 250',
    initials: 'SA',
  },
  {
    id: 9,
    name: isArabic ? 'د. محمود محمد مصطفى' : 'Dr. Mahmoud Mohamed Mostafa',
    specialty: 'dermatology',
    specialtyName: isArabic ? 'الأمراض الجلدية' : 'Dermatology',
    experience: isArabic ? '10 سنوات خبرة' : '10 years experience',
    rating: '4.8',
    reviews: 90,
    price: isArabic ? '300 جنيه' : 'EGP 300',
    initials: 'MM',
  },
  {
    id: 10,
    name: isArabic ? 'د. عاصم محمد علي' : 'Dr. Assem Mohamed Ali',
    specialty: 'dermatology',
    specialtyName: isArabic ? 'الأمراض الجلدية' : 'Dermatology',
    experience: isArabic ? '8 سنوات خبرة' : '8 years experience',
    rating: '4.7',
    reviews: 85,
    price: isArabic ? '280 جنيه' : 'EGP 280',
    initials: 'AA',
  },
  {
    id: 6,
    name: isArabic ? 'د. نور خالد' : 'Dr. Nour Khaled',
    specialty: 'dermatology',
    specialtyName: isArabic ? 'الأمراض الجلدية' : 'Dermatology',
    experience: isArabic ? '6 سنوات خبرة' : '6 years experience',
    rating: '4.7',
    reviews: 76,
    price: isArabic ? '220 جنيه' : 'EGP 220',
    initials: 'NK',
  },

  // Dentistry - طب الأسنان
  {
    id: 3,
    name: isArabic ? 'د. محمود حسن' : 'Dr. Mahmoud Hassan',
    specialty: 'dentistry',
    specialtyName: isArabic ? 'طب الأسنان' : 'Dentistry',
    experience: isArabic ? '10 سنوات خبرة' : '10 years experience',
    rating: '4.7',
    reviews: 87,
    price: isArabic ? '200 جنيه' : 'EGP 200',
    initials: 'MH',
  },
  {
    id: 11,
    name: isArabic ? 'د. محمود محمد مصطفى' : 'Dr. Mahmoud Mohamed Mostafa',
    specialty: 'dentistry',
    specialtyName: isArabic ? 'طب الأسنان' : 'Dentistry',
    experience: isArabic ? '10 سنوات خبرة' : '10 years experience',
    rating: '4.8',
    reviews: 90,
    price: isArabic ? '300 جنيه' : 'EGP 300',
    initials: 'MM',
  },
  {
    id: 12,
    name: isArabic ? 'د. عاصم محمد علي' : 'Dr. Assem Mohamed Ali',
    specialty: 'dentistry',
    specialtyName: isArabic ? 'طب الأسنان' : 'Dentistry',
    experience: isArabic ? '8 سنوات خبرة' : '8 years experience',
    rating: '4.7',
    reviews: 85,
    price: isArabic ? '280 جنيه' : 'EGP 280',
    initials: 'AA',
  },

  // Pediatrics - طب الأطفال
  {
    id: 4,
    name: isArabic ? 'د. منى إبراهيم' : 'Dr. Mona Ibrahim',
    specialty: 'pediatrics',
    specialtyName: isArabic ? 'طب الأطفال' : 'Pediatrics',
    experience: isArabic ? '9 سنوات خبرة' : '9 years experience',
    rating: '4.9',
    reviews: 110,
    price: isArabic ? '280 جنيه' : 'EGP 280',
    initials: 'MI',
  },
  {
    id: 13,
    name: isArabic ? 'د. محمود محمد مصطفى' : 'Dr. Mahmoud Mohamed Mostafa',
    specialty: 'pediatrics',
    specialtyName: isArabic ? 'طب الأطفال' : 'Pediatrics',
    experience: isArabic ? '10 سنوات خبرة' : '10 years experience',
    rating: '4.8',
    reviews: 90,
    price: isArabic ? '300 جنيه' : 'EGP 300',
    initials: 'MM',
  },
  {
    id: 14,
    name: isArabic ? 'د. عاصم محمد علي' : 'Dr. Assem Mohamed Ali',
    specialty: 'pediatrics',
    specialtyName: isArabic ? 'طب الأطفال' : 'Pediatrics',
    experience: isArabic ? '8 سنوات خبرة' : '8 years experience',
    rating: '4.7',
    reviews: 85,
    price: isArabic ? '280 جنيه' : 'EGP 280',
    initials: 'AA',
  },
]


  const specialtyOptions = [
    { value: 'all', ar: 'كل التخصصات', en: 'All Specialties' },
    { value: 'cardiology', ar: 'أمراض القلب', en: 'Cardiology' },
    { value: 'dermatology', ar: 'الأمراض الجلدية', en: 'Dermatology' },
    { value: 'dentistry', ar: 'طب الأسنان', en: 'Dentistry' },
    { value: 'pediatrics', ar: 'طب الأطفال', en: 'Pediatrics' },
  ]

  const availableDays = [
    {
      id: 'day1',
      ar: 'اليوم',
      en: 'Today',
      date: isArabic ? 'اليوم' : 'Today',
    },
    {
      id: 'day2',
      ar: 'غداً',
      en: 'Tomorrow',
      date: isArabic ? 'غداً' : 'Tomorrow',
    },
    {
      id: 'day3',
      ar: 'بعد غد',
      en: 'Day After Tomorrow',
      date: isArabic ? 'بعد غد' : 'Day After Tomorrow',
    },
  ]

  const availableTimes = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
  ]

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(search.toLowerCase()) ||
      doctor.specialtyName.toLowerCase().includes(search.toLowerCase())

    const matchesSpecialty =
      specialty === 'all' || doctor.specialty === specialty

    return matchesSearch && matchesSpecialty
  })

  const openBooking = (doctor) => {
    setSelectedDoctor(doctor)
    setSelectedSlot(null)
  }

  const closeBooking = () => {
    setSelectedDoctor(null)
    setSelectedSlot(null)
  }

  const confirmBooking = () => {
    if (!selectedDoctor || !selectedSlot) return

    const newAppointment = {
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialtyName: selectedDoctor.specialtyName,
      day: selectedSlot.day,
      dayLabel: selectedSlot.dayLabel,
      time: selectedSlot.time,
    }

    setAppointments((previous) => [
      ...previous.filter(
        (appointment) => appointment.doctorId !== selectedDoctor.id
      ),
      newAppointment,
    ])

    closeBooking()
  }

  const cancelBooking = (doctorId) => {
    setAppointments((previous) =>
      previous.filter((appointment) => appointment.doctorId !== doctorId)
    )
  }

  const getAppointment = (doctorId) =>
    appointments.find((appointment) => appointment.doctorId === doctorId)

  const isSlotBooked = (doctorId, day, time) =>
    appointments.some(
      (appointment) =>
        appointment.doctorId === doctorId &&
        appointment.day === day &&
        appointment.time === time
    )

  return (
    <div className="doctors-page" dir={dir} data-bs-theme={theme}>
      <div className="doctors-heading">
        <div>
          <span className="doctors-eyebrow">
            {isArabic ? 'الرعاية الصحية' : 'HEALTHCARE'}
          </span>
          <h1>{isArabic ? 'الأطباء' : 'Our Doctors'}</h1>
          <p>
            {isArabic
              ? 'ابحث عن الطبيب المناسب واحجز موعدك بسهولة.'
              : 'Find the right doctor and book your appointment easily.'}
          </p>
        </div>

        <div className="doctors-heading-icon">
          <i className="bi bi-person-heart" aria-hidden="true" />
        </div>
      </div>

      {appointments.length > 0 && (
        <div className="my-appointments-panel">
          <div className="my-appointments-heading">
            <i className="bi bi-calendar3" aria-hidden="true" />
            <h2>{isArabic ? 'حجوزاتي' : 'My Appointments'}</h2>
            <span>{appointments.length}</span>
          </div>

          {appointments.map((appointment) => (
            <div className="my-appointment-item" key={appointment.doctorId}>
              <div className="my-appointment-info">
                <strong>{appointment.doctorName}</strong>
                <span>{appointment.specialtyName}</span>
                <div className="my-appointment-date">
                  <i className="bi bi-calendar3" aria-hidden="true" />
                  {appointment.dayLabel}
                  <i className="bi bi-clock" aria-hidden="true" />
                  {appointment.time}
                </div>
              </div>

              <button
                className="cancel-appointment-btn"
                onClick={() => cancelBooking(appointment.doctorId)}
              >
                <i className="bi bi-trash" aria-hidden="true" />
                {isArabic ? 'إلغاء الحجز' : 'Cancel Booking'}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="doctors-search-panel">
        <div className="doctors-search-box">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isArabic
                ? 'ابحث باسم الطبيب أو التخصص...'
                : 'Search by doctor name or specialty...'
            }
          />
        </div>

        <div className="doctors-filter-box">
          <i className="bi bi-heart-pulse" aria-hidden="true" />
          <select
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
          >
            {specialtyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {isArabic ? option.ar : option.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="doctors-results-heading">
        <h2>{isArabic ? 'الأطباء المتاحون' : 'Available Doctors'}</h2>
        <span>
          {filteredDoctors.length} {isArabic ? 'أطباء' : 'Doctors'}
        </span>
      </div>

      {filteredDoctors.length > 0 ? (
        <div className="doctors-grid">
          {filteredDoctors.map((doctor) => {
            const appointment = getAppointment(doctor.id)

            return (
              <div className="doctor-card" key={doctor.id}>
                <div className="doctor-card-top">
                  <div className="doctor-avatar">{doctor.initials}</div>

                  <span className="doctor-availability">
                    <span className="doctor-availability-dot"></span>
                    {isArabic ? 'متاح للحجز' : 'Available'}
                  </span>
                </div>

                <h3>{doctor.name}</h3>
                <p className="doctor-specialty">{doctor.specialtyName}</p>

                <div className="doctor-rating">
                  <i className="bi bi-star-fill" aria-hidden="true" />
                  <strong>{doctor.rating}</strong>
                  <span>
                    ({doctor.reviews} {isArabic ? 'تقييم' : 'reviews'})
                  </span>
                </div>

                <div className="doctor-info-row">
                  <i className="bi bi-clock" aria-hidden="true" />
                  <span>{doctor.experience}</span>
                </div>

                <div className="doctor-info-row">
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  <span>
                    {isArabic ? 'عيادة SHIFA' : 'SHIFA Clinic'}
                  </span>
                </div>

                {appointment && (
                  <div className="doctor-booked-info">
                    <i className="bi bi-check-circle-fill" aria-hidden="true" />
                    <span>
                      {isArabic
                        ? `موعدك: ${appointment.dayLabel} - ${appointment.time}`
                        : `Your appointment: ${appointment.dayLabel} - ${appointment.time}`}
                    </span>
                  </div>
                )}

                <div className="doctor-card-footer">
                  <div className="doctor-price">
                    <span>
                      {isArabic ? 'سعر الكشف' : 'Consultation Fee'}
                    </span>
                    <strong>{doctor.price}</strong>
                  </div>

                  {appointment ? (
                    <button
                      className="doctor-book-btn booked"
                      onClick={() => cancelBooking(doctor.id)}
                    >
                      <i className="bi bi-x-lg" aria-hidden="true" />
                      {isArabic ? 'إلغاء الحجز' : 'Cancel Booking'}
                    </button>
                  ) : (
                    <button
                      className="doctor-book-btn"
                      onClick={() => openBooking(doctor)}
                    >
                      <i className="bi bi-calendar3" aria-hidden="true" />
                      {isArabic ? 'احجز الآن' : 'Book Now'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="doctors-empty">
          <i className="bi bi-person-heart" aria-hidden="true" />
          <h3>{isArabic ? 'لا يوجد أطباء مطابقون' : 'No Doctors Found'}</h3>
          <p>
            {isArabic
              ? 'جربي تغيير كلمة البحث أو التخصص.'
              : 'Try changing your search or specialty.'}
          </p>
        </div>
      )}

      <div className="doctors-demo-note">
        {isArabic
          ? 'بيانات الأطباء والمواعيد المعروضة تجريبية، وسيتم ربطها بالنظام الفعلي لاحقاً.'
          : 'Doctor profiles and available appointments are sample data and will be connected to the real system later.'}
      </div>

      {selectedDoctor && (
        <div className="booking-modal-overlay" onClick={closeBooking}>
          <div
            className="booking-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="booking-modal-header">
              <div>
                <span>
                  {isArabic ? 'حجز موعد جديد' : 'NEW APPOINTMENT'}
                </span>
                <h2>
                  {isArabic ? 'اختاري موعدك' : 'Choose Your Appointment'}
                </h2>
                <p>{selectedDoctor.name}</p>
              </div>

              <button
                className="booking-close-btn"
                onClick={closeBooking}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="booking-modal-body">
              <h3>
                {isArabic ? 'اختاري اليوم المناسب' : 'Select a Day'}
              </h3>

              <div className="booking-days">
                {availableDays.map((day) => (
                  <button
                    key={day.id}
                    className={`booking-day-btn ${
                      selectedSlot?.day === day.id ? 'active' : ''
                    }`}
                    onClick={() =>
                      setSelectedSlot({
                        day: day.id,
                        dayLabel: isArabic ? day.ar : day.en,
                        time: null,
                      })
                    }
                  >
                    <i className="bi bi-calendar3" aria-hidden="true" />
                    {isArabic ? day.ar : day.en}
                  </button>
                ))}
              </div>

              <h3>
                {isArabic ? 'اختاري الساعة المناسبة' : 'Select a Time'}
              </h3>

              {!selectedSlot?.day ? (
                <p className="booking-hint">
                  {isArabic
                    ? 'اختاري اليوم أولاً لعرض المواعيد.'
                    : 'Choose a day first to view available times.'}
                </p>
              ) : (
                <div className="booking-times">
                  {availableTimes.map((time) => {
                    const unavailable = isSlotBooked(
                      selectedDoctor.id,
                      selectedSlot.day,
                      time
                    )

                    return (
                      <button
                        key={time}
                        disabled={unavailable}
                        className={`booking-time-btn ${
                          selectedSlot.time === time ? 'active' : ''
                        }`}
                        onClick={() =>
                          setSelectedSlot((previous) => ({
                            ...previous,
                            time,
                          }))
                        }
                      >
                        {time}
                        {unavailable && (
                          <span>
                            {isArabic ? 'محجوز' : 'Booked'}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              <div className="booking-summary">
                <span>
                  {isArabic ? 'الطبيب:' : 'Doctor:'}
                </span>
                <strong>{selectedDoctor.name}</strong>

                <span>
                  {isArabic ? 'سعر الكشف:' : 'Fee:'}
                </span>
                <strong>{selectedDoctor.price}</strong>

                {selectedSlot?.time && (
                  <>
                    <span>
                      {isArabic ? 'الموعد:' : 'Appointment:'}
                    </span>
                    <strong>
                      {selectedSlot.dayLabel} - {selectedSlot.time}
                    </strong>
                  </>
                )}
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                className="booking-confirm-btn"
                disabled={!selectedSlot?.day || !selectedSlot?.time}
                onClick={confirmBooking}
              >
                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                {isArabic ? 'تأكيد الحجز' : 'Confirm Booking'}
              </button>

              <button
                className="booking-cancel-btn"
                onClick={closeBooking}
              >
                {isArabic ? 'رجوع' : 'Back'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Doctors
