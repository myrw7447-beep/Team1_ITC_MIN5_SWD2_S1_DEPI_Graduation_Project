
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Appointments() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const [appointments, setAppointments] = useState([
    {
      id: 1,
      name: ["أحمد محمد", "Ahmed Mohamed"],
      phone: "01012345678",
      date: "2026-12-08",
      time: "09:00 ص",
      type: "متابعة",
      status: "Confirmed",
    },
    {
      id: 2,
      name: ["علا علي", "Ola Ali"],
      phone: "01023456789",
      date: "2026-12-08",
      time: "10:30 ص",
      type: "كشف جديد",
      status: "Pending",
    },
    {
      id: 3,
      name: ["محمود حسن", "Mahmoud Hassan"],
      phone: "01034567890",
      date: "2026-12-08",
      time: "12:00 م",
      type: "متابعة",
      status: "Pending",
    },
    {
      id: 4,
      name: ["منى أحمد", "Mona Ahmed"],
      phone: "01045678901",
      date: "2026-12-09",
      time: "11:00 ص",
      type: "استشارة",
      status: "Confirmed",
    },
    {
      id: 5,
      name: ["عمر علي", "Omar Ali"],
      phone: "01056789012",
      date: "2026-12-09",
      time: "01:00 م",
      type: "كشف جديد",
      status: "Cancelled",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const updateStatus = (id, newStatus) => {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status: newStatus }
          : appointment
      )
    );
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.name.join(" ").toLowerCase().includes(search.toLowerCase()) ||
      appointment.phone.includes(search);

    const matchesFilter =
      filter === "All" || appointment.status === filter;

    return matchesSearch && matchesFilter;
  });

  const pendingCount = appointments.filter(
    (item) => item.status === "Pending"
  ).length;

  const confirmedCount = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;

  const cancelledCount = appointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const getTimeText = (time) =>
    isArabic ? time : time.replace("ص", "AM").replace("م", "PM");

  const getTypeText = (type) => {
    if (isArabic) return type;
    const types = {
      "متابعة": "Follow-up",
      "كشف جديد": "New visit",
      "استشارة": "Consultation",
    };
    return types[type] || type;
  };

  const getStatusText = (status) => {
    if (isArabic) {
      const statuses = {
        Confirmed: "مؤكد",
        Pending: "قيد الانتظار",
        Cancelled: "ملغي",
      };

      return statuses[status];
    }

    return status;
  };

  return (
    <div className="doctor-appointments">
      <PageHeader
        title={isArabic ? "المواعيد" : "Appointments"}
        subtitle={
          isArabic
            ? "إدارة ومتابعة مواعيد المرضى"
            : "Manage and track your patient appointments"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "إجمالي المواعيد" : "Total Appointments"}
              </span>
              <i className="bi bi-calendar3 text-primary fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{appointments.length}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "المواعيد المؤكدة" : "Confirmed"}
              </span>
              <i className="bi bi-check-circle text-success fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{confirmedCount}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "في الانتظار" : "Pending"}
              </span>
              <i className="bi bi-clock text-warning fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{pendingCount}</h3>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between">
              <span className="text-secondary">
                {isArabic ? "المواعيد الملغية" : "Cancelled"}
              </span>
              <i className="bi bi-x-circle text-danger fs-5"></i>
            </div>
            <h3 className="mt-2 mb-0">{cancelledCount}</h3>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-center">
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
                    ? "ابحث باسم المريض أو رقم الهاتف..."
                    : "Search by patient name or phone..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <select
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">
                {isArabic ? "كل المواعيد" : "All Appointments"}
              </option>
              <option value="Confirmed">
                {isArabic ? "المواعيد المؤكدة" : "Confirmed"}
              </option>
              <option value="Pending">
                {isArabic ? "قيد الانتظار" : "Pending"}
              </option>
              <option value="Cancelled">
                {isArabic ? "المواعيد الملغية" : "Cancelled"}
              </option>
            </select>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="mb-1">
              {isArabic ? "قائمة المواعيد" : "Appointments List"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? `${filteredAppointments.length} موعد`
                : `${filteredAppointments.length} appointments`}
            </p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>{isArabic ? "المريض" : "Patient"}</th>
                <th>{isArabic ? "رقم الهاتف" : "Phone"}</th>
                <th>{isArabic ? "التاريخ" : "Date"}</th>
                <th>{isArabic ? "الوقت" : "Time"}</th>
                <th>{isArabic ? "نوع الزيارة" : "Visit Type"}</th>
                <th>{isArabic ? "الحالة" : "Status"}</th>
                <th>{isArabic ? "الإجراءات" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="fw-semibold">{appointment.name[isArabic ? 0 : 1]}</td>
                    <td>{appointment.phone}</td>
                    <td>{appointment.date}</td>
                    <td>{getTimeText(appointment.time)}</td>
                    <td>{getTypeText(appointment.type)}</td>
                    <td>
                      <span
                        className={`status-badge badge-${appointment.status.toLowerCase()}`}
                      >
                        {getStatusText(appointment.status)}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        {appointment.status === "Pending" && (
                          <>
                            <button
                              className="btn btn-sm btn-success"
                              title={isArabic ? "تأكيد" : "Confirm"}
                              onClick={() =>
                                updateStatus(appointment.id, "Confirmed")
                              }
                            >
                              <i className="bi bi-check-lg"></i>
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              title={isArabic ? "إلغاء" : "Cancel"}
                              onClick={() =>
                                updateStatus(appointment.id, "Cancelled")
                              }
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </>
                        )}

                        {appointment.status === "Confirmed" && (
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title={isArabic ? "إلغاء الموعد" : "Cancel"}
                            onClick={() =>
                              updateStatus(appointment.id, "Cancelled")
                            }
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        )}

                        {appointment.status === "Cancelled" && (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            title={isArabic ? "إعادة إلى الانتظار" : "Restore"}
                            onClick={() =>
                              updateStatus(appointment.id, "Pending")
                            }
                          >
                            <i className="bi bi-arrow-counterclockwise"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-secondary">
                    {isArabic ? "لا توجد مواعيد مطابقة" : "No appointments found"}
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

export default Appointments;
