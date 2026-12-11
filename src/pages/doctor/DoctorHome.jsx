
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import doctorImage from "../../assets/images/doctors/doctor-profile.png";

function DoctorHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const stats = [
    {
      title: isArabic ? "مواعيد اليوم" : "Today's Appointments",
      number: 4,
      icon: "bi-calendar-check",
      note: isArabic ? "مواعيد مجدولة اليوم" : "Scheduled for today",
    },
    {
      title: isArabic ? "طلبات الحجز" : "Booking Requests",
      number: 5,
      icon: "bi-clock-history",
      note: isArabic ? "في انتظار الموافقة" : "Waiting for approval",
    },
    {
      title: isArabic ? "المرضى" : "Patients",
      number: 8,
      icon: "bi-people",
      note: isArabic ? "منهم 6 حالات مزمنة" : "6 chronic cases",
    },
    {
      title: isArabic ? "الزيارات المكتملة" : "Completed Visits",
      number: 8,
      icon: "bi-clipboard-check",
      note: isArabic ? "زيارات تم الانتهاء منها" : "Completed visits",
    },
  ];

  const appointments = [
    {
      id: 1,
      name: isArabic ? "أحمد محمد" : "Ahmed Mohamed",
      time: isArabic ? "09:00 ص" : "09:00 AM",
      type: isArabic ? "متابعة" : "Follow-up",
      status: "confirmed",
    },
    {
      id: 2,
      name: isArabic ? "سارة علي" : "Sara Ali",
      time: isArabic ? "10:30 ص" : "10:30 AM",
      type: isArabic ? "كشف جديد" : "New visit",
      status: "confirmed",
    },
    {
      id: 3,
      name: isArabic ? "محمود حسن" : "Mahmoud Hassan",
      time: isArabic ? "12:00 م" : "12:00 PM",
      type: isArabic ? "متابعة" : "Follow-up",
      status: "pending",
    },
  ];

  return (
    <div className="doctor-home">
      <PageHeader
        title={isArabic ? "الرئيسية" : "Dashboard"}
        subtitle={
          isArabic
            ? "نظرة عامة على مواعيدك ومرضاك"
            : "Overview of your appointments and patients"
        }
      />

      
      <div className="doctor-welcome mb-4">
        <div className="row align-items-center">
          <div className="col-lg-7 p-4 p-lg-5">
            <span className="doctor-welcome-label">
              <i className="bi bi-heart-pulse me-2"></i>
              {isArabic ? "لوحة تحكم الطبيب" : "Doctor Dashboard"}
            </span>

            <h2 className="text-white mt-3 mb-2">
              {isArabic ? "مرحباً بعودتك، دكتور!" : "Welcome back, Doctor!"}
            </h2>

            <p className="mb-4">
              {isArabic
                ? "نتمنى لك يوماً موفقاً. تابع مواعيدك ومرضاك من مكان واحد."
                : "Have a great day. Manage your appointments and patients in one place."}
            </p>

            <Link to="/doctor/appointments" className="btn btn-light">
              {isArabic ? "عرض المواعيد" : "View Appointments"}
              <i
                className={`bi ${isArabic ? "bi-arrow-left" : "bi-arrow-right"} ms-2`}
              ></i>
            </Link>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <img
              src={doctorImage}
              alt="Doctor"
              className="doctor-welcome-image"
            />
          </div>
        </div>
      </div>

      
      <div className="row g-3 mb-4">
        {stats.map((item) => (
          <div className="col-12 col-sm-6 col-xl-3" key={item.title}>
            <div className="card-box doctor-stat-card">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="doctor-stat-icon">
                  <i className={`bi ${item.icon}`}></i>
                </div>

                <span className="small text-secondary">
                  {isArabic ? "اليوم" : "Today"}
                </span>
              </div>

              <h3 className="doctor-stat-number">{item.number}</h3>
              <h6>{item.title}</h6>
              <p className="small text-secondary mb-0">{item.note}</p>
            </div>
          </div>
        ))}
      </div>

      
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card-box p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="mb-1">
                  {isArabic ? "مواعيد اليوم" : "Today's Appointments"}
                </h5>

                <p className="text-secondary small mb-0">
                  {isArabic
                    ? "المواعيد القادمة"
                    : "Your upcoming appointments"}
                </p>
              </div>

              <Link
                to="/doctor/appointments"
                className="btn btn-sm btn-outline-primary"
              >
                {isArabic ? "عرض الكل" : "View All"}
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>{isArabic ? "المريض" : "Patient"}</th>
                    <th>{isArabic ? "الوقت" : "Time"}</th>
                    <th>{isArabic ? "نوع الزيارة" : "Visit Type"}</th>
                    <th>{isArabic ? "الحالة" : "Status"}</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item) => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.name}</td>
                      <td>{item.time}</td>
                      <td>{item.type}</td>
                      <td>
                        <span className={`status-badge badge-${item.status}`}>
                          {item.status === "confirmed"
                            ? isArabic
                              ? "مؤكد"
                              : "Confirmed"
                            : isArabic
                              ? "في الانتظار"
                              : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        
        <div className="col-lg-4">
          <div className="card-box p-3 p-md-4 h-100">
            <h5 className="mb-3">
              {isArabic ? "اختصارات سريعة" : "Quick Actions"}
            </h5>

            <div className="d-grid gap-2">
              <Link
                to="/doctor/patients"
                className="btn btn-outline-primary text-start"
              >
                <i className="bi bi-people me-2"></i>
                {isArabic ? "المرضى" : "Patients"}
              </Link>

              <Link
                to="/doctor/notes"
                className="btn btn-outline-primary text-start"
              >
                <i className="bi bi-clipboard2-pulse me-2"></i>
                {isArabic ? "الملاحظات الطبية" : "Clinical Notes"}
              </Link>

              <Link
                to="/doctor/prescriptions"
                className="btn btn-outline-primary text-start"
              >
                <i className="bi bi-capsule me-2"></i>
                {isArabic ? "الوصفات الطبية" : "Prescriptions"}
              </Link>

              <Link
                to="/doctor/lab-results"
                className="btn btn-outline-primary text-start"
              >
                <i className="bi bi-beaker me-2"></i>
                {isArabic ? "نتائج التحاليل" : "Lab Results"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorHome;
