
import { useState } from 'react'

import {
  faHouse,
  faCalendarDays,
  faFlask,
  faCapsules,
  faUser,
  faRightFromBracket,
  faBars,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import './PatientLayout.css'

function PatientLayout({
  language,
  onLanguageChange,
  onLogout,
  currentPage,
  setCurrentPage,
  isLoading,
  children,
}) {
  const isArabic = language === 'ar'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const menuItems = [
    { id: 'dashboard', icon: faHouse, ar: 'الرئيسية', en: 'Dashboard' },
    { id: 'appointments', icon: faCalendarDays, ar: 'المواعيد', en: 'Appointments' },
    { id: 'labResults', icon: faFlask, ar: 'نتائج التحاليل', en: 'Lab Results' },
    { id: 'medications', icon: faCapsules, ar: 'الأدوية', en: 'Medications' },
    { id: 'profile', icon: faUser, ar: 'الملف الشخصي', en: 'My Profile' },
  ]

  const handleNavigation = (page) => {
    setCurrentPage(page)
    setIsSidebarOpen(false)
  }

  const handleLogout = () => {
    setIsSidebarOpen(false)
    onLogout()
  }

  return (
    <div
      className={`dashboard-page ${isArabic ? 'arabic' : 'english'} ${
        isSidebarOpen ? 'sidebar-open' : ''
      }`}
    >

      {isSidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className="dashboard-sidebar"
        dir={isArabic ? 'rtl' : 'ltr'}
      >

        <h2 className="dashboard-logo">
          شفا <span>SHIFA</span>
        </h2>

        <p className="sidebar-label">
          {isArabic ? 'القائمة الرئيسية' : 'MAIN MENU'}
        </p>

        <nav className="dashboard-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={currentPage === item.id ? 'active' : ''}
              onClick={() => handleNavigation(item.id)}
            >
              <FontAwesomeIcon icon={item.icon} />
              {isArabic ? item.ar : item.en}
            </button>
          ))}
        </nav>

        <button
          className="dashboard-logout"
          onClick={handleLogout}
        >
          <FontAwesomeIcon icon={faRightFromBracket} />
          {isArabic ? 'تسجيل الخروج' : 'Logout'}
        </button>

      </aside>

      <main
        className="dashboard-main"
        dir={isArabic ? 'rtl' : 'ltr'}
      >

        <header className="dashboard-header glass-card">

          <button
            className="mobile-menu-btn"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <FontAwesomeIcon
              icon={isSidebarOpen ? faXmark : faBars}
            />
          </button>

          <div>
            <h1>
              {isArabic ? 'مرحباً بعودتك 👋' : 'Welcome Back 👋'}
            </h1>

            <p>
              {isArabic
                ? 'نتمنى لك دوام الصحة والعافية'
                : 'We wish you good health and wellness'}
            </p>
          </div>

          <button
            className="dashboard-language-btn"
            onClick={onLanguageChange}
            disabled={isLoading}
          >
            {isArabic ? 'English' : 'العربية'}
          </button>

        </header>

        {children}

      </main>

      {isLoading && (
        <div className="dashboard-language-loading" dir="ltr">

          <h2 className="loading-logo">
            شفا <span>SHIFA</span>
          </h2>

          <div className="loading-spinner"></div>

          <p>
            {isArabic
              ? 'جارٍ تغيير اللغة...'
              : 'Changing language...'}
          </p>

        </div>
      )}

    </div>
  )
}

export default PatientLayout
