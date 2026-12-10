import { useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "../../styles/patient-pages.css";

function Profile() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const { user, login } = useAuth();
  const isArabic = lang === "ar";
  const fileInputRef = useRef(null)

  const [isEditing, setIsEditing] = useState(false)

  const [patient, setPatient] = useState(() => ({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    birthDate: user?.birthDate || "",
    gender: user?.gender || "male",
    image: user?.image || "",
  }))

  const [editedPatient, setEditedPatient] = useState(patient)

  const handleChange = (e) => {
    setEditedPatient({
      ...editedPatient,
      [e.target.name]: e.target.value,
    })
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert(isArabic ? 'من فضلك اختر صورة صحيحة' : 'Please choose a valid image')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(isArabic ? 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت' : 'Image must be smaller than 5 MB')
      e.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setEditedPatient((previous) => ({
        ...previous,
        image: reader.result,
      }))
    }

    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSave = () => {
    setPatient(editedPatient)
    const token = localStorage.getItem("token")
    if (token) login({ ...user, ...editedPatient }, token)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedPatient(patient)
    setIsEditing(false)
  }

  const fields = [
    {
      name: 'name',
      label: isArabic ? 'الاسم بالكامل' : 'Full Name',
      icon: "bi-person",
      type: 'text',
    },
    {
      name: 'email',
      label: isArabic ? 'البريد الإلكتروني' : 'Email Address',
      icon: "bi-envelope",
      type: 'email',
    },
    {
      name: 'phone',
      label: isArabic ? 'رقم الهاتف' : 'Phone Number',
      icon: "bi-telephone",
      type: 'tel',
    },
    {
      name: 'birthDate',
      label: isArabic ? 'تاريخ الميلاد' : 'Date of Birth',
      icon: "bi-calendar3",
      type: 'date',
    },
  ]

  return (
    <div className="patient-page profile-page" dir={dir} data-bs-theme={theme}>

      <div className="profile-heading">
        <div>
          <h2>{isArabic ? 'الملف الشخصي' : 'My Profile'}</h2>
          <p>
            {isArabic
              ? 'اعرض وعدّل بياناتك الشخصية'
              : 'View and manage your personal information'}
          </p>
        </div>
      </div>

      <div className="profile-card glass-card">

        <div className="profile-top">

          <div className="profile-avatar-wrapper">
            <div className="profile-avatar">
              {editedPatient.image ? (
                <img
                  src={editedPatient.image}
                  alt="Patient"
                  className="profile-avatar-image"
                />
              ) : (
                <i className="bi bi-person" aria-hidden="true" />
              )}
            </div>

            {isEditing && (
              <>
                <button
                  type="button"
                  className="profile-camera-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title={isArabic ? 'تغيير الصورة' : 'Change Photo'}
                >
                  <i className="bi bi-camera" aria-hidden="true" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                />
              </>
            )}
          </div>

          <div className="profile-user-info">
            <h3>{editedPatient.name}</h3>
            <p>{editedPatient.email}</p>
            <span>
              {isArabic ? 'مريض' : 'Patient'}
            </span>
          </div>

        </div>

        <div className="profile-divider"></div>

        <div className="profile-section-heading">
          <h3>
            {isArabic ? 'المعلومات الشخصية' : 'Personal Information'}
          </h3>

          {!isEditing && (
            <button
              className="profile-edit-btn"
              onClick={() => {
                setEditedPatient(patient)
                setIsEditing(true)
              }}
            >
              <i className="bi bi-pencil" aria-hidden="true" />
              {isArabic ? 'تعديل البيانات' : 'Edit Profile'}
            </button>
          )}
        </div>

        <div className="profile-fields">
          {fields.map((field) => (
            <div className="profile-field" key={field.name}>
              <label>{field.label}</label>

              <div className="profile-input-wrapper">
                <i className={"bi " + field.icon} aria-hidden="true" />

                <input
                  type={field.type}
                  name={field.name}
                  value={editedPatient[field.name]}
                  onChange={handleChange}
                  readOnly={!isEditing}
                />
              </div>
            </div>
          ))}

          <div className="profile-field">
            <label>{isArabic ? 'النوع' : 'Gender'}</label>

            <div className="profile-input-wrapper">
              <i className="bi bi-gender-ambiguous" aria-hidden="true" />

              <select
                name="gender"
                value={editedPatient.gender}
                onChange={handleChange}
                disabled={!isEditing}
              >
                <option value="male">
                  {isArabic ? 'ذكر' : 'Male'}
                </option>
                <option value="female">
                  {isArabic ? 'أنثى' : 'Female'}
                </option>
              </select>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="profile-actions">
            <button
              className="profile-save-btn"
              onClick={handleSave}
            >
              <i className="bi bi-floppy" aria-hidden="true" />
              {isArabic ? 'حفظ التغييرات' : 'Save Changes'}
            </button>

            <button
              className="profile-cancel-btn"
              onClick={handleCancel}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
              {isArabic ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default Profile
