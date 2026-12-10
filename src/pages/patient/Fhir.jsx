import { useNavigate } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'
import "../../styles/patient/Fhir.css";

function FHIRRecord() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const navigate = useNavigate();


  const [height, setHeight] = useState('170')
  const [weight, setWeight] = useState('70')
  const [editingField, setEditingField] = useState(null)
  const [tempValue, setTempValue] = useState('')

  const startEditing = (field, value) => {
    setEditingField(field)
    setTempValue(value)
  }

  const saveValue = () => {
    const numericValue = Number(tempValue)

    if (!tempValue.trim() || !Number.isFinite(numericValue) || numericValue <= 0) {
      return
    }

    if (editingField === 'height') {
      setHeight(tempValue)
    } else if (editingField === 'weight') {
      setWeight(tempValue)
    }

    setEditingField(null)
    setTempValue('')
  }

  const cancelEditing = () => {
    setEditingField(null)
    setTempValue('')
  }

  const records = [
    {
      id: 'personal',
      icon: 'bi-person',
      title: isArabic ? 'البيانات الشخصية' : 'Personal Information',
      value: isArabic ? 'عرض وتعديل بياناتك الشخصية' : 'View your personal profile',
      clickable: true,
    },
    {
      id: 'blood',
      icon: 'bi-droplet',
      title: isArabic ? 'فصيلة الدم' : 'Blood Type',
      value: 'O+',
    },
  ]

  const measurements = [
    {
      id: 'height',
      icon: 'bi-rulers',
      title: isArabic ? 'الطول' : 'Height',
      value: height,
      unit: isArabic ? 'سم' : 'cm',
    },
    {
      id: 'weight',
      icon: 'bi-speedometer',
      title: isArabic ? 'الوزن' : 'Weight',
      value: weight,
      unit: isArabic ? 'كجم' : 'kg',
    },
  ]

  return (
    <div className="fhir-page" dir={dir} data-bs-theme={theme}>
      <div className="fhir-heading">
        <div>
          <span className="fhir-subtitle">
            {isArabic ? 'ملفي الصحي' : 'MY HEALTH'}
          </span>

          <h1>
            {isArabic ? 'السجل الصحي الإلكتروني' : 'FHIR Medical Record'}
          </h1>

          <p>
            {isArabic
              ? 'عرض بياناتك الصحية وسجلاتك الطبية في مكان واحد.'
              : 'View your health information and medical records in one place.'}
          </p>
        </div>

        <div className="fhir-heading-icon">
          <i className="bi bi-file-earmark-medical" aria-hidden="true" />
        </div>
      </div>

      <div className="fhir-status-card">
        <div className="fhir-status-icon">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
        </div>

        <div className="fhir-status-text">
          <h3>{isArabic ? 'السجل الطبي متاح' : 'Medical Record Available'}</h3>
          <p>
            {isArabic
              ? 'يمكنك الاطلاع على بياناتك الصحية المسجلة.'
              : 'Your recorded health information is available.'}
          </p>
        </div>

        <span className="fhir-status-badge">
          {isArabic ? 'نشط' : 'Active'}
        </span>
      </div>

      <div className="fhir-section-title">
        <h2>{isArabic ? 'ملخص البيانات الصحية' : 'Health Information Summary'}</h2>
        <span>{isArabic ? '4 سجلات' : '4 Records'}</span>
      </div>

      <div className="fhir-records-grid">
        {records.map((record) => (
          <div
            key={record.id}
            className={`fhir-record-card ${record.clickable ? 'fhir-clickable-card' : ''}`}
            onClick={
              record.clickable
                ? () => navigate('/patient/profile')
                : undefined
            }
            role={record.clickable ? 'button' : undefined}
            tabIndex={record.clickable ? 0 : undefined}
            onKeyDown={
              record.clickable
                ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      navigate('/patient/profile')
                    }
                  }
                : undefined
            }
          >
            <div className="fhir-record-top">
              <div className="fhir-record-icon">
                <i className={"bi " + (record.icon)} aria-hidden="true" />
              </div>

              {record.clickable && (
                <span className="fhir-open-profile">
                  <i className="bi bi-arrow-left" aria-hidden="true" />
                  {isArabic ? 'عرض الملف' : 'View Profile'}
                </span>
              )}
            </div>

            <h3>{record.title}</h3>
            <p>{record.value}</p>
          </div>
        ))}

        {measurements.map((item) => (
          <div className="fhir-record-card" key={item.id}>
            <div className="fhir-record-top">
              <div className="fhir-record-icon">
                <i className={"bi " + (item.icon)} aria-hidden="true" />
              </div>

              {editingField !== item.id && (
                <button
                  className="fhir-edit-btn"
                  onClick={() => startEditing(item.id, item.value)}
                  type="button"
                >
                  <i className="bi bi-pencil" aria-hidden="true" />
                  {isArabic ? 'تعديل' : 'Edit'}
                </button>
              )}
            </div>

            <h3>{item.title}</h3>

            {editingField === item.id ? (
              <div className="fhir-edit-area">
                <div className="fhir-input-wrapper">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={tempValue}
                    onChange={(event) => setTempValue(event.target.value)}
                    autoFocus
                  />
                  <span>{item.unit}</span>
                </div>

                <div className="fhir-edit-actions">
                  <button
                    className="fhir-save-btn"
                    onClick={saveValue}
                    type="button"
                  >
                    <i className="bi bi-floppy" aria-hidden="true" />
                    {isArabic ? 'حفظ' : 'Save'}
                  </button>

                  <button
                    className="fhir-cancel-btn"
                    onClick={cancelEditing}
                    type="button"
                  >
                    <i className="bi bi-x-lg" aria-hidden="true" />
                    {isArabic ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="fhir-measurement-value">
                {item.value} {item.unit}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="fhir-details-card">
        <div className="fhir-details-header">
          <div>
            <h2>{isArabic ? 'تفاصيل السجل' : 'Record Details'}</h2>
            <p>
              {isArabic
                ? 'معلومات عن تنسيق السجل الطبي'
                : 'Information about your medical record format'}
            </p>
          </div>

          <i className="bi bi-file-earmark-medical" aria-hidden="true" />
        </div>

        <div className="fhir-detail-row">
          <span>{isArabic ? 'نوع السجل' : 'Record Type'}</span>
          <strong>FHIR</strong>
        </div>

        <div className="fhir-detail-row">
          <span>{isArabic ? 'حالة السجل' : 'Record Status'}</span>
          <strong className="fhir-verified">
            <i className="bi bi-check-circle-fill" aria-hidden="true" />
            {isArabic ? 'متاح' : 'Available'}
          </strong>
        </div>

        <div className="fhir-detail-row">
          <span>{isArabic ? 'آخر تحديث' : 'Last Updated'}</span>
          <strong>
            <i className="bi bi-clock" aria-hidden="true" />
            {isArabic ? 'غير محدد' : 'Not specified'}
          </strong>
        </div>
      </div>
    </div>
  )
}

export default FHIRRecord
