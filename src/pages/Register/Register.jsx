
import { useState } from 'react'
import doctorImage from '../../assets/doctor-patient.jpg'
import './Register.css'

function Register({ onLoginClick }) {
  const [language, setLanguage] = useState('ar')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const isArabic = language === 'ar'

  function handleLanguageChange() {
    const nextLanguage = isArabic ? 'en' : 'ar'

    setIsLoading(true)

    setTimeout(() => {
      setLanguage(nextLanguage)
      setIsLoading(false)
    }, 800)
  }

  function handleRegister(event) {
    event.preventDefault()

    setShowSuccess(true)

    setTimeout(() => {
      setShowSuccess(false)
      onLoginClick()
    }, 3000)
  }

  return (
    <div className={`register-page ${isArabic ? 'arabic' : 'english'}`}>

      <div className="register-content" dir={isArabic ? 'rtl' : 'ltr'}>

        <header className="register-header">
          <h2 className="register-logo">
            شفا <span>SHIFA</span>
          </h2>

          <button
            className="register-language-btn"
            onClick={handleLanguageChange}
            disabled={isLoading || showSuccess}
          >
            {isArabic ? 'English' : 'العربية'}
          </button>
        </header>

        <div className="register-form-container">

          <h1>
            {isArabic ? 'إنشاء حساب جديد' : 'Create Account'}
          </h1>

          <p className="register-subtitle">
            {isArabic
              ? 'انضم إلينا وابدأ في متابعة صحتك بسهولة'
              : 'Join us and start managing your health'}
          </p>

          <form onSubmit={handleRegister}>

            <div className="register-input-group">
              <label>
                {isArabic ? 'الاسم بالكامل' : 'Full Name'}
              </label>

              <input
                type="text"
                placeholder={isArabic ? 'أدخل اسمك بالكامل' : 'Enter your full name'}
                required
              />
            </div>

            <div className="register-input-group">
              <label>
                {isArabic ? 'البريد الإلكتروني' : 'Email Address'}
              </label>

              <input
                type="email"
                placeholder={isArabic ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                required
              />
            </div>

            <div className="register-input-group">
              <label>
                {isArabic ? 'رقم الهاتف' : 'Phone Number'}
              </label>

              <input
                type="tel"
                dir={isArabic ? 'rtl' : 'ltr'}
                placeholder={isArabic ? 'أدخل رقم هاتفك' : 'Enter your phone number'}
                required
              />
            </div>

            <div className="register-input-group">
              <label>
                {isArabic ? 'كلمة المرور' : 'Password'}
              </label>

              <div className="register-password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isArabic ? 'أنشئ كلمة مرور' : 'Create a password'}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? (isArabic ? 'إخفاء' : 'Hide')
                    : (isArabic ? 'إظهار' : 'Show')}
                </button>
              </div>
            </div>

            <div className="register-input-group">
              <label>
                {isArabic ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              </label>

              <div className="register-password-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder={isArabic ? 'أعد إدخال كلمة المرور' : 'Confirm your password'}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword
                    ? (isArabic ? 'إخفاء' : 'Hide')
                    : (isArabic ? 'إظهار' : 'Show')}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="register-submit-btn"
              disabled={showSuccess}
            >
              {isArabic ? 'إنشاء الحساب' : 'Create Account'}
            </button>

          </form>

          <p className="register-login-text">
            {isArabic ? 'لديك حساب بالفعل؟' : 'Already have an account?'}

            <span onClick={onLoginClick}>
              {isArabic ? ' تسجيل الدخول' : ' Sign In'}
            </span>
          </p>

        </div>
      </div>

      <div className="register-image">

        <img src={doctorImage} alt="Doctor and patient" />

        <div className="register-image-overlay" dir={isArabic ? 'rtl' : 'ltr'}>
          <h2>
            {isArabic
              ? 'رحلتك الصحية تبدأ هنا'
              : 'Your Health Journey Starts Here'}
          </h2>

          <p>
            {isArabic
              ? 'تابع سجلك الطبي وكن دائماً على اطلاع بصحتك'
              : 'Manage your medical records and stay informed'}
          </p>
        </div>

      </div>

      {/* Success Message */}

      {showSuccess && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(30, 20, 25, 0.45)',
            backdropFilter: 'blur(6px)',
            padding: '20px',
          }}
        >
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            style={{
              width: '100%',
              maxWidth: '380px',
              padding: '40px 25px',
              textAlign: 'center',
              background: '#fff',
              borderRadius: '25px',
              boxShadow: '0 15px 50px rgba(0,0,0,0.2)',
              animation: 'successPop 0.4s ease',
            }}
          >
            <div
              style={{
                width: '75px',
                height: '75px',
                margin: '0 auto 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                background: '#e5f8ed',
                color: '#20a45a',
                fontSize: '42px',
                fontWeight: 'bold',
              }}
            >
              ✓
            </div>

            <h2
              style={{
                color: '#8b0018',
                fontSize: '24px',
                marginBottom: '12px',
              }}
            >
              {isArabic
                ? 'تم إنشاء الحساب بنجاح!'
                : 'Account Created Successfully!'}
            </h2>

            <p
              style={{
                color: '#777',
                fontSize: '15px',
                margin: 0,
              }}
            >
              {isArabic
                ? 'أهلاً بك في SHIFA CARE'
                : 'Welcome to SHIFA CARE'}
            </p>

            <p
              style={{
                color: '#999',
                fontSize: '13px',
                marginTop: '18px',
              }}
            >
              {isArabic
                ? 'جاري الانتقال إلى تسجيل الدخول...'
                : 'Redirecting to login...'}
            </p>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="language-loading" dir="ltr">
          <h2 className="loading-logo">
            شفا <span>SHIFA</span>
          </h2>

          <div className="loading-spinner"></div>

          <p>
            {isArabic ? 'جارٍ تغيير اللغة...' : 'Changing language...'}
          </p>
        </div>
      )}

      <style>
        {`
          @keyframes successPop {
            from {
              opacity: 0;
              transform: scale(0.8);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>

    </div>
  )
}

export default Register
