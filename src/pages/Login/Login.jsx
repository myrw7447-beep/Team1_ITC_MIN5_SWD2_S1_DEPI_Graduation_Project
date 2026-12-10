
import { useState } from 'react'
import doctorImage from '../../assets/doctor-patient.jpg'
import './Login.css'

function Login({ onRegisterClick, onLoginSuccess }) {
  const [language, setLanguage] = useState('ar')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const isArabic = language === 'ar'

  function handleLanguageChange() {
    const nextLanguage = isArabic ? 'en' : 'ar'

    setIsLoading(true)

    setTimeout(() => {
      setLanguage(nextLanguage)
      setIsLoading(false)
    }, 800)
  }

  function handleLogin(event) {
    event.preventDefault()
    onLoginSuccess()
  }

  return (
    <div className={`login-page ${isArabic ? 'arabic' : 'english'}`}>

      <div className="login-image">
        <img src={doctorImage} alt="Doctor and patient" />

        <div className="image-overlay" dir={isArabic ? 'rtl' : 'ltr'}>
          <h2>{isArabic ? 'صحتك في أيد أمينة' : 'Your Health, Our Priority'}</h2>
          <p>{isArabic ? 'سجلك الصحي في مكان واحد' : 'Your health records in one place'}</p>
        </div>
      </div>

      <div className="login-content" dir={isArabic ? 'rtl' : 'ltr'}>

        <header className="login-header">
          <h2 className="logo">شفا <span>SHIFA</span></h2>

          <button
            className="language-btn"
            onClick={handleLanguageChange}
            disabled={isLoading}
          >
            {isArabic ? 'English' : 'العربية'}
          </button>
        </header>

        <div className="login-form-container">

          <h1>{isArabic ? 'أهلاً بعودتك!' : 'Welcome Back!'}</h1>

          <p className="subtitle">
            {isArabic
              ? 'سجل دخولك للوصول إلى ملفك الطبي'
              : 'Sign in to access your medical records'}
          </p>

          <form onSubmit={handleLogin}>

            <div className="input-group">
              <label>{isArabic ? 'البريد الإلكتروني' : 'Email Address'}</label>

              <input
                type="email"
                placeholder={isArabic ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                required
              />
            </div>

            <div className="input-group">
              <label>{isArabic ? 'كلمة المرور' : 'Password'}</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isArabic ? 'أدخل كلمة المرور' : 'Enter your password'}
                  required
                />

                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? (isArabic ? 'إخفاء' : 'Hide')
                    : (isArabic ? 'إظهار' : 'Show')}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember">
                <input type="checkbox" />
                {isArabic ? 'تذكرني' : 'Remember me'}
              </label>

              <a href="#forgot">
                {isArabic ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
              </a>
            </div>

            <button type="submit" className="login-btn">
              {isArabic ? 'تسجيل الدخول' : 'Sign In'}
            </button>

          </form>

          <p className="register-text">
            {isArabic ? 'ليس لديك حساب؟' : "Don't have an account?"}

            <span onClick={onRegisterClick}>
              {isArabic ? ' إنشاء حساب جديد' : ' Create Account'}
            </span>
          </p>

        </div>
      </div>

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

    </div>
  )
}

export default Login
