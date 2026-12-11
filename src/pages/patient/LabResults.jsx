
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'


import "../../styles/patient/LabResults.css";

function LabResults() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";


  const [searchTerm, setSearchTerm] = useState('')

  const labTests = [
    {
      id: 1,
      name: 'Complete Blood Count',
      arabicName: 'صورة دم كاملة',
      date: '25 Nov 2026',
      result: 'Normal',
      arabicResult: 'طبيعي',
      value: 'Within normal range',
      arabicValue: 'ضمن المعدل الطبيعي',
      status: 'normal',
    },
    {
      id: 2,
      name: 'Blood Glucose',
      arabicName: 'سكر الدم',
      date: '20 Nov 2026',
      result: 'High',
      arabicResult: 'مرتفع',
      value: '145 mg/dL',
      arabicValue: '145 مجم/ديسيلتر',
      status: 'high',
    },
    {
      id: 3,
      name: 'Vitamin D',
      arabicName: 'فيتامين د',
      date: '15 Nov 2026',
      result: 'Low',
      arabicResult: 'منخفض',
      value: '18 ng/mL',
      arabicValue: '18 نانو جرام/مل',
      status: 'low',
    },
    {
      id: 4,
      name: 'Cholesterol Test',
      arabicName: 'تحليل الكوليسترول',
      date: '10 Nov 2026',
      result: 'Normal',
      arabicResult: 'طبيعي',
      value: 'Within normal range',
      arabicValue: 'ضمن المعدل الطبيعي',
      status: 'normal',
    },
    {
      id: 5,
      name: 'Kidney Function Test',
      arabicName: 'وظائف الكلى',
      date: '05 Nov 2026',
      result: 'Normal',
      arabicResult: 'طبيعي',
      value: 'Within normal range',
      arabicValue: 'ضمن المعدل الطبيعي',
      status: 'normal',
    },
  ]

  const filteredTests = labTests.filter((test) => {
    const search = searchTerm.toLowerCase()

    return (
      test.name.toLowerCase().includes(search) ||
      test.arabicName.includes(search)
    )
  })

  const normalCount = labTests.filter(
    (test) => test.status === 'normal'
  ).length

  const abnormalCount = labTests.filter(
    (test) => test.status !== 'normal'
  ).length

  return (
    <div className="lab-results-page" dir={dir} data-bs-theme={theme}>

      <section className="lab-results-heading">
        <div>
          <h1>
            {isArabic ? 'نتائج التحاليل' : 'Lab Results'}
          </h1>

          <p>
            {isArabic
              ? 'تابع نتائج فحوصاتك وتقاريرك الطبية'
              : 'Track your laboratory tests and medical reports'}
          </p>
        </div>

        <div className="lab-heading-icon">
          <i className="bi bi-eyedropper" aria-hidden="true" />
        </div>
      </section>

      <section className="lab-summary">

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon">
              <i className="bi bi-file-earmark-medical" aria-hidden="true" />
            </div>

            <div>
              <h3>{labTests.length}</h3>
              <p>
                {isArabic ? 'إجمالي التحاليل' : 'Total Tests'}
              </p>
            </div>
          </div>
        </div>

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon normal-icon">
              <i className="bi bi-check-circle-fill" aria-hidden="true" />
            </div>

            <div>
              <h3>{normalCount}</h3>
              <p>
                {isArabic ? 'نتائج طبيعية' : 'Normal Results'}
              </p>
            </div>
          </div>
        </div>

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon abnormal-icon">
              <i className="bi bi-exclamation-triangle" aria-hidden="true" />
            </div>

            <div>
              <h3>{abnormalCount}</h3>
              <p>
                {isArabic ? 'نتائج تحتاج للمراجعة' : 'Needs Review'}
              </p>
            </div>
          </div>
        </div>

      </section>

      <section className="lab-search-section">
        <div className="lab-search-box">
          <i className="bi bi-search" aria-hidden="true" />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={
              isArabic
                ? 'ابحث عن تحليل...'
                : 'Search for a test...'
            }
          />
        </div>
      </section>

      <section className="lab-tests-section">

        <h2>
          {isArabic ? 'سجل التحاليل' : 'Laboratory History'}
        </h2>

        <div className="lab-tests-list">

          {filteredTests.length > 0 ? (
            filteredTests.map((test) => (

              <div className="lab-test-card glass-card" key={test.id}>
                <div className="lab-card-content">

                  <div className="lab-test-icon">
                    <i className="bi bi-eyedropper" aria-hidden="true" />
                  </div>

                  <div className="lab-test-details">
                    <h3>
                      {isArabic ? test.arabicName : test.name}
                    </h3>

                    <p className="lab-test-date">
                      <i className="bi bi-calendar3" aria-hidden="true" />
                      {test.date}
                    </p>

                    <p className="lab-test-value">
                      {isArabic ? test.arabicValue : test.value}
                    </p>
                  </div>

                  <span className={`lab-status ${test.status}`}>
                    {isArabic ? test.arabicResult : test.result}
                  </span>

                  <i className="bi bi-box-arrow-up-right lab-test-arrow" aria-hidden="true" />

                </div>
              </div>

            ))
          ) : (

            <div className="lab-empty-state glass-card">
              <i className="bi bi-search" aria-hidden="true" />

              <p>
                {isArabic
                  ? 'لم يتم العثور على نتائج'
                  : 'No results found'}
              </p>
            </div>

          )}

        </div>
      </section>

    </div>
  )
}

export default LabResults
