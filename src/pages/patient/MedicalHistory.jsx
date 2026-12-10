
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'
import "../../styles/patient/MedicalHistory.css";

function MedicalHistory() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";

  const [activeTab, setActiveTab] = useState('history')

  const tabs = [
    { id: 'history', ar: 'التاريخ المرضي', en: 'Medical History', count: 4 },
    { id: 'diagnoses', ar: 'التشخيصات', en: 'Diagnoses', count: 4 },
    { id: 'notes', ar: 'ملاحظات الأطباء', en: 'Doctors Notes', count: 4 },
    { id: 'visits', ar: 'الزيارات السابقة', en: 'Previous Visits', count: 4 },
  ]

  const sections = [
    {
      id: 'chronic',
      icon: 'bi-heart-pulse',
      title: isArabic ? 'الأمراض المزمنة والمتابعة' : 'Chronic Conditions & Follow-up',
      items: [
        {
          title: isArabic ? 'ارتفاع طفيف في ضغط الدم' : 'Mild High Blood Pressure',
          description: isArabic ? 'منذ 2026، تحت المتابعة' : 'Since 2026, under monitoring',
        },
        {
          title: isArabic ? 'نقص فيتامين د' : 'Vitamin D Deficiency',
          description: isArabic ? 'تحت العلاج حالياً' : 'Currently under treatment',
        },
      ],
    },
    {
      id: 'allergies',
      icon: 'bi-exclamation-triangle',
      title: isArabic ? 'الحساسية' : 'Allergies',
      items: [
        {
          title: isArabic ? 'حساسية من البنسلين' : 'Penicillin Allergy',
          description: isArabic ? 'طفح جلدي – يجب إبلاغ أي طبيب أو صيدلي' : 'Skin rash – inform doctors and pharmacists',
        },
        {
          title: isArabic ? 'حساسية موسمية' : 'Seasonal Allergy',
          description: isArabic ? 'غبار الطلع، في الربيع والخريف' : 'Pollen, during spring and autumn',
        },
      ],
    },
    {
      id: 'surgeries',
      icon: 'bi-scissors',
      title: isArabic ? 'العمليات السابقة' : 'Previous Surgeries',
      items: [
        {
          title: isArabic ? 'استئصال الزائدة الدودية' : 'Appendectomy',
          description: isArabic ? 'عام 2015، بدون مضاعفات' : 'In 2015, no complications',
        },
      ],
    },
    {
      id: 'family',
      icon: 'bi-people',
      title: isArabic ? 'التاريخ العائلي' : 'Family History',
      items: [
        {
          title: isArabic ? 'السكر في العائلة' : 'Family History of Diabetes',
          description: isArabic ? 'الأب مصاب بالسكر من النوع الثاني' : 'Father has type 2 diabetes',
        },
        {
          title: isArabic ? 'ضغط الدم في العائلة' : 'Family History of Blood Pressure',
          description: isArabic ? 'الأم تعاني من ارتفاع ضغط الدم' : 'Mother has high blood pressure',
        },
      ],
    },
  ]

  const otherTabContent = {
    diagnoses: [
      { title: isArabic ? 'ارتفاع ضغط الدم' : 'High Blood Pressure', description: isArabic ? 'تحت المتابعة الطبية' : 'Under medical monitoring' },
      { title: isArabic ? 'نقص فيتامين د' : 'Vitamin D Deficiency', description: isArabic ? 'تشخيص مسجل' : 'Recorded diagnosis' },
      { title: isArabic ? 'حساسية البنسلين' : 'Penicillin Allergy', description: isArabic ? 'حساسية دوائية' : 'Drug allergy' },
      { title: isArabic ? 'الحساسية الموسمية' : 'Seasonal Allergy', description: isArabic ? 'حساسية بيئية' : 'Environmental allergy' },
    ],
    notes: [
      { title: isArabic ? 'متابعة ضغط الدم' : 'Blood Pressure Follow-up', description: isArabic ? 'يُنصح بقياس الضغط بانتظام.' : 'Regular blood pressure monitoring is recommended.' },
      { title: isArabic ? 'مستوى فيتامين د' : 'Vitamin D Level', description: isArabic ? 'متابعة الاستجابة للعلاج.' : 'Monitor response to treatment.' },
      { title: isArabic ? 'مراجعة الحساسية' : 'Allergy Review', description: isArabic ? 'تجنب مسببات الحساسية المعروفة.' : 'Avoid known allergens.' },
      { title: isArabic ? 'نمط الحياة' : 'Lifestyle', description: isArabic ? 'الاهتمام بالتغذية والنشاط البدني.' : 'Maintain healthy nutrition and activity.' },
    ],
    visits: [
      { title: isArabic ? 'زيارة متابعة عامة' : 'General Follow-up', description: isArabic ? 'مراجعة الحالة الصحية العامة' : 'General health review' },
      { title: isArabic ? 'زيارة متابعة الضغط' : 'Blood Pressure Visit', description: isArabic ? 'متابعة قياسات ضغط الدم' : 'Blood pressure check' },
      { title: isArabic ? 'زيارة التحاليل' : 'Lab Results Visit', description: isArabic ? 'مراجعة نتائج التحاليل' : 'Review of lab results' },
      { title: isArabic ? 'زيارة استشارة' : 'Consultation Visit', description: isArabic ? 'استشارة طبية عامة' : 'General medical consultation' },
    ],
  }

  const selectedTab = tabs.find((tab) => tab.id === activeTab)

  return (
    <div className="medical-history-page" dir={dir} data-bs-theme={theme}>
      <div className="medical-history-heading">
        <div>
          <h1>{isArabic ? 'السجل الطبي' : 'Medical History'}</h1>
          <p>
            {isArabic
              ? 'تاريخك المرضي والتشخيصات وملاحظات الأطباء وزياراتك السابقة.'
              : 'Your medical history, diagnoses, doctors notes and previous visits.'}
          </p>
        </div>
      </div>

      <div className="medical-history-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`medical-history-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{isArabic ? tab.ar : tab.en}</span>
            <span className="medical-history-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {activeTab === 'history' ? (
        <div className="medical-history-grid">
          {sections.map((section) => (
            <div className="medical-history-card" key={section.id}>
              <div className="medical-history-card-heading">
                <h2>{section.title}</h2>
                <div className="medical-history-card-icon">
                  <i className={"bi " + (section.icon)} aria-hidden="true" />
                </div>
              </div>

              <div className="medical-history-items">
                {section.items.map((item, index) => (
                  <div className="medical-history-item" key={index}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="medical-history-list">
          <div className="medical-history-list-heading">
            <div className="medical-history-card-icon">
              <i className={"bi " + (activeTab === 'diagnoses'
                    ? 'bi-heart-pulse'
                    : activeTab === 'notes'
                      ? 'bi-file-earmark-medical'
                      : 'bi-calendar-check')} aria-hidden="true" />
            </div>
            <div>
              <h2>{isArabic ? selectedTab.ar : selectedTab.en}</h2>
              <p>
                {isArabic
                  ? 'عرض المعلومات المسجلة في ملفك الطبي.'
                  : 'Information recorded in your medical file.'}
              </p>
            </div>
          </div>

          {otherTabContent[activeTab].map((item, index) => (
            <div className="medical-history-list-item" key={index}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <span>{isArabic ? 'مسجل' : 'Recorded'}</span>
            </div>
          ))}
        </div>
      )}

      <div className="medical-history-disclaimer">
        {isArabic
          ? 'هذه بيانات تجريبية للواجهة الأمامية، وسيتم استبدالها بالبيانات الفعلية عند ربط النظام بالـ API.'
          : 'This is sample frontend data. It will be replaced with actual data when the API is connected.'}
      </div>
    </div>
  )
}

export default MedicalHistory
