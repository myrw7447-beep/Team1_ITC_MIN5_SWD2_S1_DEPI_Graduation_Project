
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Notifications() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const initialNotifications = [
    {
      id: 1,
      title: "New Appointment Request",
      message: "Ahmed Mohamed requested a new appointment.",
      date: "2026-12-08",
      time: "09:30 AM",
      type: "appointment",
      read: false,
    },
    {
      id: 2,
      title: "Appointment Confirmed",
      message: "Your appointment with Sara Ali has been confirmed.",
      date: "2026-12-08",
      time: "08:15 AM",
      type: "success",
      read: false,
    },
    {
      id: 3,
      title: "New Lab Result",
      message: "A new laboratory result is available for Mahmoud Hassan.",
      date: "2026-12-07",
      time: "02:00 PM",
      type: "lab",
      read: true,
    },
    {
      id: 4,
      title: "Appointment Reminder",
      message: "You have an upcoming appointment with Mona Ahmed.",
      date: "2026-12-07",
      time: "11:00 AM",
      type: "reminder",
      read: true,
    },
    {
      id: 5,
      title: "New Patient",
      message: "Omar Ali has been added to your patient list.",
      date: "2026-12-06",
      time: "10:20 AM",
      type: "patient",
      read: false,
    },
  ];

  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("All");

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "Unread") return !item.read;
    if (filter === "Read") return item.read;
    return true;
  });

  const getNotificationIcon = (type) => {
    const icons = {
      appointment: "bi-calendar-plus",
      success: "bi-check-circle",
      lab: "bi-clipboard2-pulse",
      reminder: "bi-alarm",
      patient: "bi-person-plus",
    };

    return icons[type] || "bi-bell";
  };

  const getNotificationColor = (type) => {
    const colors = {
      appointment: "text-primary",
      success: "text-success",
      lab: "text-info",
      reminder: "text-warning",
      patient: "text-danger",
    };

    return colors[type] || "text-secondary";
  };

  const getTranslatedTitle = (title) => {
    if (!isArabic) return title;

    const titles = {
      "New Appointment Request": "طلب موعد جديد",
      "Appointment Confirmed": "تم تأكيد الموعد",
      "New Lab Result": "نتيجة تحليل جديدة",
      "Appointment Reminder": "تذكير بموعد",
      "New Patient": "مريض جديد",
    };

    return titles[title] || title;
  };

  const getTranslatedMessage = (message) => {
    if (!isArabic) return message;

    const messages = {
      "Ahmed Mohamed requested a new appointment.":
        "أحمد محمد طلب حجز موعد جديد.",
      "Your appointment with Sara Ali has been confirmed.":
        "تم تأكيد موعدك مع سارة علي.",
      "A new laboratory result is available for Mahmoud Hassan.":
        "توجد نتيجة تحليل جديدة للمريض محمود حسن.",
      "You have an upcoming appointment with Mona Ahmed.":
        "لديك موعد قادم مع منى أحمد.",
      "Omar Ali has been added to your patient list.":
        "تمت إضافة عمر علي إلى قائمة المرضى.",
    };

    return messages[message] || message;
  };

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const clearAllNotifications = () => {
    const confirmed = window.confirm(
      isArabic
        ? "هل أنت متأكد من حذف جميع الإشعارات؟"
        : "Are you sure you want to delete all notifications?"
    );

    if (confirmed) {
      setNotifications([]);
    }
  };

  return (
    <div className="doctor-notifications-page">
      <PageHeader
        title={isArabic ? "الإشعارات" : "Notifications"}
        subtitle={
          isArabic
            ? "تابع آخر التحديثات والتنبيهات الخاصة بك"
            : "Stay updated with your latest alerts and activities"
        }
      />

      
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "إجمالي الإشعارات" : "Total Notifications"}
                </p>
                <h3 className="mb-0">{notifications.length}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-bell"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "غير مقروءة" : "Unread"}
                </p>
                <h3 className="mb-0">{unreadCount}</h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-envelope"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-secondary mb-2">
                  {isArabic ? "مقروءة" : "Read"}
                </p>
                <h3 className="mb-0">
                  {notifications.length - unreadCount}
                </h3>
              </div>
              <div className="doctor-stat-icon">
                <i className="bi bi-envelope-check"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h5 className="mb-1">
              {isArabic ? "كل الإشعارات" : "All Notifications"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "لديك"
                : "You have"}{" "}
              {unreadCount}{" "}
              {isArabic ? "إشعارات غير مقروءة" : "unread notifications"}
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <i className="bi bi-check2-all me-1"></i>
              {isArabic ? "تحديد الكل كمقروء" : "Mark All as Read"}
            </button>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={clearAllNotifications}
              disabled={notifications.length === 0}
            >
              <i className="bi bi-trash me-1"></i>
              {isArabic ? "حذف الكل" : "Clear All"}
            </button>
          </div>
        </div>

        
        <div className="d-flex flex-wrap gap-2 mb-4">
          {[
            { value: "All", en: "All", ar: "الكل" },
            { value: "Unread", en: "Unread", ar: "غير مقروءة" },
            { value: "Read", en: "Read", ar: "مقروءة" },
          ].map((item) => (
            <button
              type="button"
              key={item.value}
              className={`btn btn-sm ${
                filter === item.value
                  ? "btn-primary"
                  : "btn-outline-secondary"
              }`}
              onClick={() => setFilter(item.value)}
            >
              {isArabic ? item.ar : item.en}
            </button>
          ))}
        </div>

        
        <div className="d-flex flex-column gap-3">
          {filteredNotifications.map((item) => (
            <div
              key={item.id}
              className={`border rounded-3 p-3 ${
                item.read ? "bg-body" : "bg-body-tertiary"
              }`}
            >
              <div className="d-flex align-items-start gap-3">
                <div
                  className={`doctor-stat-icon flex-shrink-0 ${getNotificationColor(
                    item.type
                  )}`}
                >
                  <i
                    className={`bi ${getNotificationIcon(item.type)}`}
                  ></i>
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex flex-column flex-md-row justify-content-between gap-2">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h6 className="mb-0">
                          {getTranslatedTitle(item.title)}
                        </h6>

                        {!item.read && (
                          <span className="badge bg-primary">
                            {isArabic ? "جديد" : "New"}
                          </span>
                        )}
                      </div>

                      <p className="text-secondary mb-2">
                        {getTranslatedMessage(item.message)}
                      </p>

                      <small className="text-secondary">
                        <i className="bi bi-calendar3 me-1"></i>
                        {item.date}
                        <span className="mx-2">•</span>
                        <i className="bi bi-clock me-1"></i>
                        {isArabic
                          ? item.time.replace("AM", "ص").replace("PM", "م")
                          : item.time}
                      </small>
                    </div>

                    <div className="d-flex align-items-start gap-2">
                      {!item.read && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => markAsRead(item.id)}
                          title={isArabic ? "تحديد كمقروء" : "Mark as read"}
                        >
                          <i className="bi bi-check2"></i>
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteNotification(item.id)}
                        title={isArabic ? "حذف" : "Delete"}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredNotifications.length === 0 && (
            <div className="text-center py-5 text-secondary">
              <i className="bi bi-bell-slash fs-1 d-block mb-3"></i>
              <h6>
                {isArabic ? "لا توجد إشعارات" : "No Notifications"}
              </h6>
              <p className="small mb-0">
                {isArabic
                  ? "لا توجد إشعارات في هذا القسم حالياً"
                  : "There are no notifications in this section"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;
