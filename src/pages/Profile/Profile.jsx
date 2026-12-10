
import { useState, useRef } from 'react'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUser,
  faEnvelope,
  faPhone,
  faCalendar,
  faVenusMars,
  faPen,
  faSave,
  faXmark,
  faCamera,
} from '@fortawesome/free-solid-svg-icons'

import './Profile.css'

function Profile({ language = 'ar' }) {
  const isArabic = language === 'ar'
  const fileInputRef = useRef(null)

  const [isEditing, setIsEditing] = useState(false)

  const [patient, setPatient] = useState({
    name: 'أحمد محمد',
    email: 'ahmed@example.com',
    phone: '01012345678',
    birthDate: '1998-05-15',
    gender: 'male',
    image: '',
  })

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
      icon: faUser,
      type: 'text',
    },
    {
      name: 'email',
      label: isArabic ? 'البريد الإلكتروني' : 'Email Address',
      icon: faEnvelope,
      type: 'email',
    },
    {
      name: 'phone',
      label: isArabic ? 'رقم الهاتف' : 'Phone Number',
      icon: faPhone,
      type: 'tel',
    },
    {
      name: 'birthDate',
      label: isArabic ? 'تاريخ الميلاد' : 'Date of Birth',
      icon: faCalendar,
      type: 'date',
    },
  ]

  return (
    <div className="profile-page" dir={isArabic ? 'rtl' : 'ltr'}>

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
                <FontAwesomeIcon icon={faUser} />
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
                  <FontAwesomeIcon icon={faCamera} />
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
              <FontAwesomeIcon icon={faPen} />
              {isArabic ? 'تعديل البيانات' : 'Edit Profile'}
            </button>
          )}
        </div>

        <div className="profile-fields">
          {fields.map((field) => (
            <div className="profile-field" key={field.name}>
              <label>{field.label}</label>

              <div className="profile-input-wrapper">
                <FontAwesomeIcon icon={field.icon} />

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
              <FontAwesomeIcon icon={faVenusMars} />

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
              <FontAwesomeIcon icon={faSave} />
              {isArabic ? 'حفظ التغييرات' : 'Save Changes'}
            </button>

            <button
              className="profile-cancel-btn"
              onClick={handleCancel}
            >
              <FontAwesomeIcon icon={faXmark} />
              {isArabic ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default Profile
