
import { useState } from 'react'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUserDoctor,
  faUserInjured,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons'

import './RoleSelection.css'

function RoleSelection({ onSelectRole, language = 'ar', onLanguageChange, isLoading = false }) {
  const isArabic = language === 'ar'

  return (
    <div className="role-selection-page" dir={isArabic ? 'rtl' : 'ltr'}>

      {isLoading && (
        <div className="role-language-loading">
          <div className="role-loading-logo">
            SHIFA <span>CARE</span>
          </div>

          <div className="role-loading-spinner"></div>

          <p>
            {isArabic ? 'جاري تغيير اللغة...' : 'Changing language...'}
          </p>
        </div>
      )}

      <div className="role-selection-container">

        <div className="role-top-bar">
          <div className="role-logo">
            SHIFA <span>CARE</span>
          </div>

          <button
            className="role-language-btn"
            onClick={onLanguageChange}
            disabled={isLoading}
          >
            {isArabic ? 'English' : 'العربية'}
          </button>
        </div>

        <div className="role-header">
          <h1>SHIFA <span>CARE</span></h1>

          <p>
            {isArabic
              ? 'مرحباً بك في بوابة الرعاية الصحية'
              : 'Welcome to the Healthcare Portal'}
          </p>
        </div>

        <div className="role-title">
          <h2>
            {isArabic
              ? 'كيف تريد الدخول؟'
              : 'How would you like to continue?'}
          </h2>

          <p>
            {isArabic
              ? 'اختر نوع حسابك للمتابعة'
              : 'Select your account type to continue'}
          </p>
        </div>

        <div className="role-cards">

          <button
            className="role-card"
            onClick={() => onSelectRole('patient')}
          >
            <div className="role-icon patient-icon">
              <FontAwesomeIcon icon={faUserInjured} />
            </div>

            <h3>{isArabic ? 'مريض' : 'Patient'}</h3>

            <p>
              {isArabic
                ? 'تابع مواعيدك ونتائج تحاليلك وأدويتك'
                : 'Manage appointments, lab results and medications'}
            </p>

            <span>
              {isArabic ? 'متابعة كمريض' : 'Continue as Patient'}
              <FontAwesomeIcon icon={faArrowRight} />
            </span>
          </button>

          <button
            className="role-card"
            onClick={() => onSelectRole('doctor')}
          >
            <div className="role-icon doctor-icon">
              <FontAwesomeIcon icon={faUserDoctor} />
            </div>

            <h3>{isArabic ? 'طبيب' : 'Doctor'}</h3>

            <p>
              {isArabic
                ? 'الدخول إلى بوابة الطبيب'
                : 'Access the doctor portal'}
            </p>

            <span>
              {isArabic ? 'متابعة كطبيب' : 'Continue as Doctor'}
              <FontAwesomeIcon icon={faArrowRight} />
            </span>
          </button>

        </div>

        <div className="role-footer">
          SHIFA CARE © 2026
        </div>

      </div>
    </div>
  )
}

export default RoleSelection
