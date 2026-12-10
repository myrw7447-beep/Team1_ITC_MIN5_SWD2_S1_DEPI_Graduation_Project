
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'
import "../../styles/patient/Notifications.css";

function Notifications() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";


  const initialNotifications = [
    {
      id: 1,
      type: 'appointment',
      title: isArabic ? 'تذكير بموعدك الطبي' : 'Appointment Reminder',
      description: isArabic
        ? 'لديك موعد طبي مع د. أحمد محمد. لا تنسَ الحضور في الموعد المحدد.'
        : 'You have an appointment with Dr. Ahmed Mohamed. Remember to arrive on time.',
      time: isArabic ? 'منذ 10 دقائق' : '10 minutes ago',
      read: false,
    },
    {
      id: 2,
      type: 'lab',
      title: isArabic ? 'نتيجة تحليل جديدة' : 'New Lab Result',
      description: isArabic
        ? 'نتيجة تحليل الدم أصبحت متاحة الآن. يمكنك الاطلاع عليها من صفحة نتائج التحاليل.'
        : 'Your blood test result is now available. You can view it on the Lab Results page.',
      time: isArabic ? 'منذ ساعة' : '1 hour ago',
      read: false,
    },
    {
      id: 3,
      type: 'medication',
      title: isArabic ? 'تذكير بتناول الدواء' : 'Medication Reminder',
      description: isArabic
        ? 'حان موعد الجرعة التالية من الدواء المسجل في جدول أدويتك.'
        : 'It is time for your next dose of the medication listed in your schedule.',
      time: isArabic ? 'منذ 3 ساعات' : '3 hours ago',
      read: false,
    },
    {
      id: 4,
      type: 'appointment',
      title: isArabic ? 'تم تأكيد الموعد' : 'Appointment Confirmed',
      description: isArabic
        ? 'تم تسجيل طلب حجز موعدك بنجاح في النظام التجريبي.'
        : 'Your appointment booking request has been registered successfully.',
      time: isArabic ? 'أمس' : 'Yesterday',
      read: true,
    },
    {
      id: 5,
      type: 'lab',
      title: isArabic ? 'تم تحديث نتائج التحاليل' : 'Lab Results Updated',
      description: isArabic
        ? 'تم تحديث بيانات نتائج التحاليل في ملفك الصحي التجريبي.'
        : 'Your sample lab results information has been updated.',
      time: isArabic ? 'منذ يومين' : '2 days ago',
      read: true,
    },
    {
      id: 6,
      type: 'medication',
      title: isArabic ? 'تحديث قائمة الأدوية' : 'Medication List Updated',
      description: isArabic
        ? 'تم تحديث قائمة الأدوية الخاصة بك.'
        : 'Your medication list has been updated.',
      time: isArabic ? 'منذ 3 أيام' : '3 days ago',
      read: true,
    },
  ]

  const [notifications, setNotifications] = useState(initialNotifications)
  const [activeFilter, setActiveFilter] = useState('all')

  const unreadCount = notifications.filter((item) => !item.read).length

  const filters = [
    { id: 'all', ar: 'الكل', en: 'All' },
    { id: 'unread', ar: 'غير مقروء', en: 'Unread' },
    { id: 'appointment', ar: 'المواعيد', en: 'Appointments' },
    { id: 'lab', ar: 'التحاليل', en: 'Lab Results' },
    { id: 'medication', ar: 'الأدوية', en: 'Medications' },
  ]

  const notificationTypes = {
    appointment: {
      icon: 'bi-calendar3',
      label: isArabic ? 'موعد طبي' : 'Appointment',
    },
    lab: {
      icon: 'bi-eyedropper',
      label: isArabic ? 'نتائج تحاليل' : 'Lab Results',
    },
    medication: {
      icon: 'bi-capsule-pill',
      label: isArabic ? 'أدوية' : 'Medication',
    },
  }

  const filteredNotifications = notifications.filter((item) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'unread') return !item.read
    return item.type === activeFilter
  })

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    )
  }

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  return (
    <div className="notifications-page" dir={dir} data-bs-theme={theme}>
      <div className="notifications-heading">
        <div>
          <span className="notifications-eyebrow">
            {isArabic ? 'مركز التنبيهات' : 'NOTIFICATION CENTER'}
          </span>

          <h1>{isArabic ? 'الإشعارات' : 'Notifications'}</h1>

          <p>
            {isArabic
              ? 'تابع آخر التحديثات والتذكيرات الخاصة بصحتك.'
              : 'Stay updated with your health reminders and notifications.'}
          </p>
        </div>

        <div className="notifications-heading-icon">
          <i className="bi bi-bell" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="notifications-heading-badge">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">
          <i className="bi bi-bell" aria-hidden="true" />
        </div>

        <div>
          <strong>
            {isArabic
              ? `لديك ${unreadCount} إشعارات غير مقروءة`
              : `You have ${unreadCount} unread notifications`}
          </strong>
          <p>
            {isArabic
              ? 'تابع إشعاراتك حتى لا تفوتك أي تحديثات مهمة.'
              : 'Check your notifications to stay up to date.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            className="notifications-read-all"
            onClick={markAllAsRead}
          >
            <i className="bi bi-check2-all" aria-hidden="true" />
            {isArabic ? 'قراءة الكل' : 'Mark All Read'}
          </button>
        )}
      </div>

      <div className="notifications-toolbar">
        <div className="notifications-filter-title">
          <i className="bi bi-funnel" aria-hidden="true" />
          <span>{isArabic ? 'تصفية الإشعارات' : 'Filter Notifications'}</span>
        </div>

        <div className="notifications-filters">
          {filters.map((filter) => (
            <button
              key={filter.id}
              className={`notifications-filter-btn ${
                activeFilter === filter.id ? 'active' : ''
              }`}
              onClick={() => setActiveFilter(filter.id)}
            >
              {isArabic ? filter.ar : filter.en}
            </button>
          ))}
        </div>
      </div>

      <div className="notifications-list-heading">
        <h2>{isArabic ? 'آخر الإشعارات' : 'Recent Notifications'}</h2>
        <span>
          {filteredNotifications.length}{' '}
          {isArabic ? 'إشعارات' : 'Notifications'}
        </span>
      </div>

      {filteredNotifications.length > 0 ? (
        <div className="notifications-list">
          {filteredNotifications.map((item) => {
            const type = notificationTypes[item.type]

            return (
              <div
                key={item.id}
                className={`notification-card ${!item.read ? 'unread' : ''}`}
              >
                <div className={`notification-icon ${item.type}`}>
                  <i className={"bi " + (type.icon)} aria-hidden="true" />
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3>{item.title}</h3>
                    {!item.read && (
                      <span className="notification-unread-dot"></span>
                    )}
                  </div>

                  <p>{item.description}</p>

                  <div className="notification-meta">
                    <span className="notification-category">
                      {type.label}
                    </span>

                    <span className="notification-time">
                      <i className="bi bi-clock" aria-hidden="true" />
                      {item.time}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!item.read && (
                    <button
                      className="notification-action-btn read"
                      onClick={() => markAsRead(item.id)}
                      title={isArabic ? 'تحديد كمقروء' : 'Mark as read'}
                    >
                      <i className="bi bi-check-lg" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    className="notification-action-btn delete"
                    onClick={() => deleteNotification(item.id)}
                    title={isArabic ? 'حذف الإشعار' : 'Delete notification'}
                  >
                    <i className="bi bi-trash" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="notifications-empty">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          <h3>
            {isArabic ? 'لا توجد إشعارات هنا' : 'No Notifications Here'}
          </h3>
          <p>
            {isArabic
              ? 'لا توجد إشعارات تطابق الفلتر المحدد.'
              : 'There are no notifications matching this filter.'}
          </p>
        </div>
      )}

      <div className="notifications-demo-note">
        {isArabic
          ? 'هذه إشعارات تجريبية للواجهة الأمامية، وسيتم استبدالها بالإشعارات الفعلية عند ربط النظام بالـ Backend.'
          : 'These are sample frontend notifications. They will be replaced with actual notifications when the backend is connected.'}
      </div>
    </div>
  )
}

export default Notifications
