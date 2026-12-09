import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { todayISO } from "../../utils/date.js";

const pageData = {
  adminHome: {
    title: ["نظرة عامة على المنصة", "Platform Overview"],
    subtitle: ["ملخص حالة منصة شفا", "Shifa platform overview"],
    stats: [["إجمالي المستخدمين", "Total Users", "248", "bi-people"], ["الأطباء", "Doctors", "32", "bi-person-heart"], ["المرضى", "Patients", "210", "bi-person"], ["المواعيد", "Appointments", "86", "bi-calendar-check"]],
    note: ["الأرقام دي تجريبية للعرض فقط وليست بيانات مباشرة من السيرفر.", "These figures are demo data and are not live server data."],
    links: [["إدارة المرضى", "Manage patients", "/admin/patients", "bi-people"], ["إدارة الأطباء", "Manage doctors", "/admin/doctors", "bi-person-heart"], ["المواعيد", "Appointments", "/admin/appointments", "bi-calendar3"], ["الإحصائيات", "Statistics", "/admin/statistics", "bi-bar-chart"]],
    columns: [["النشاط", "Activity"], ["العدد", "Count"], ["الفترة", "Period"]],
    records: [[["المواعيد", "Appointments"], ["18", "18"], ["اليوم", "Today"]], [["المستخدمون الجدد", "New users"], ["12", "12"], ["هذا الأسبوع", "This week"]], [["طلبات الانتظار", "Pending requests"], ["7", "7"], ["حاليًا", "Now"]]]
  },
  adminPatients: {
    title: ["إدارة المرضى", "Patients Management"], subtitle: ["قائمة المرضى المسجلين على المنصة", "Patients registered on the platform"],
    columns: [["الاسم", "Name"], ["البريد الإلكتروني", "Email"], ["رقم الهاتف", "Phone"], ["الحالة", "Status"]],
    records: [[["Ahmed Mohamed", "Ahmed Mohamed"], ["ahmed@example.com", "ahmed@example.com"], ["01012345678", "01012345678"], ["نشط", "Active"]], [["Sara Ali", "Sara Ali"], ["sara@example.com", "sara@example.com"], ["01023456789", "01023456789"], ["نشط", "Active"]], [["Mona Ahmed", "Mona Ahmed"], ["mona@example.com", "mona@example.com"], ["01034567890", "01034567890"], ["غير نشط", "Inactive"]]]
  },
  adminDoctors: {
    title: ["إدارة الأطباء", "Doctors Management"], subtitle: ["مراجعة بيانات الأطباء وحالة الحساب", "Review doctor details and account status"],
    columns: [["الطبيب", "Doctor"], ["التخصص", "Specialty"], ["البريد الإلكتروني", "Email"], ["الحالة", "Status"]],
    records: [[["Dr. Ahmed Mohamed", "Dr. Ahmed Mohamed"], ["قلب", "Cardiology"], ["ahmed.doc@example.com", "ahmed.doc@example.com"], ["نشط", "Active"]], [["Dr. Salma Hassan", "Dr. Salma Hassan"], ["أطفال", "Pediatrics"], ["salma.doc@example.com", "salma.doc@example.com"], ["نشط", "Active"]], [["Dr. Omar Ali", "Dr. Omar Ali"], ["جلدية", "Dermatology"], ["omar.doc@example.com", "omar.doc@example.com"], ["قيد المراجعة", "Pending"]]]
  },
  adminAppointments: {
    title: ["إدارة المواعيد", "Appointments Management"], subtitle: ["متابعة حجوزات المرضى وحالاتها", "Review patient bookings and their status"],
    columns: [["المريض", "Patient"], ["الطبيب", "Doctor"], ["التاريخ", "Date"], ["الحالة", "Status"]],
    records: [[["Ahmed Mohamed", "Ahmed Mohamed"], ["Dr. Ahmed", "Dr. Ahmed"], ["2026-12-08", "2026-12-08"], ["مؤكد", "Confirmed"]], [["Sara Ali", "Sara Ali"], ["Dr. Salma", "Dr. Salma"], ["2026-12-09", "2026-12-09"], ["قيد الانتظار", "Pending"]], [["Mona Ahmed", "Mona Ahmed"], ["Dr. Omar", "Dr. Omar"], ["2026-12-10", "2026-12-10"], ["ملغي", "Cancelled"]]]
  },
  adminUsers: {
    title: ["المستخدمون والأدوار", "Users & Roles"], subtitle: ["عرض حسابات المستخدمين والأدوار", "Review user accounts and roles"],
    columns: [["المستخدم", "User"], ["الدور", "Role"], ["الصلاحية", "Access"]],
    records: [[["Ahmed Mohamed", "Ahmed Mohamed"], ["مريض", "Patient"], ["مستخدم", "User"]], [["Dr. Ahmed", "Dr. Ahmed"], ["طبيب", "Doctor"], ["مستخدم", "User"]], [["Admin", "Admin"], ["مدير النظام", "Administrator"], ["مدير", "Admin"]]]
  },
  adminStats: {
    title: ["إحصائيات المنصة", "Platform Statistics"], subtitle: ["مؤشرات عامة توضيحية", "General platform indicators"],
    stats: [["المستخدمون", "Users", "248", "bi-people"], ["المواعيد المكتملة", "Completed appointments", "64", "bi-calendar-check"], ["الأطباء النشطون", "Active doctors", "29", "bi-person-check"], ["طلبات الانتظار", "Pending requests", "7", "bi-hourglass"]],
    note: ["الإحصائيات دي تجريبية، وسيتم استبدالها ببيانات الـBackend عند توفير الـAPI.", "These are demo statistics and can be replaced with backend data when API endpoints are available."]
  },
  adminActivity: {
    title: ["سجل النشاط", "Activity Log"], subtitle: ["آخر الأنشطة المسجلة كمثال توضيحي", "Recent activities shown as examples"],
    columns: [["النشاط", "Activity"], ["المستخدم", "User"], ["التاريخ", "Date"]],
    records: [[["تسجيل الدخول", "Login"], ["Ahmed Mohamed", "Ahmed Mohamed"], ["2026-12-08", "2026-12-08"]], [["تحديث الملف الشخصي", "Profile update"], ["Dr. Ahmed", "Dr. Ahmed"], ["2026-12-08", "2026-12-08"]], [["إرسال طلب حجز", "Booking request"], ["Sara Ali", "Sara Ali"], ["2026-12-07", "2026-12-07"]]]
  },
  adminSettings: {
    title: ["إعدادات المنصة", "Platform Settings"], subtitle: ["تفضيلات العرض التجريبية", "Demo display preferences"], settings: true
  },
  patientHome: {
    title: ["الرئيسية", "Dashboard"], subtitle: ["ملخص لمتابعة رحلتك الصحية", "A summary of your health journey"],
    stats: [["المواعيد القادمة", "Upcoming appointments", "2", "bi-calendar-check"], ["نتائج التحاليل", "Lab results", "3", "bi-clipboard2-pulse"], ["الأدوية الحالية", "Current medications", "2", "bi-capsule"], ["الإشعارات", "Notifications", "4", "bi-bell"]],
    note: ["المعلومات المعروضة بيانات تجريبية وليست سجلك الطبي الحقيقي.", "The information shown is demo content, not your real medical record."],
    links: [["مواعيدي", "My appointments", "/patient/appointments", "bi-calendar3"], ["حجز موعد", "Book appointment", "/patient/appointments/new", "bi-plus-circle"], ["نتائج التحاليل", "Lab results", "/patient/lab-results", "bi-clipboard2-pulse"], ["الأدوية", "Medications", "/patient/medications", "bi-capsule"]]
  },
  patientAppointments: {
    title: ["مواعيدي", "My Appointments"], subtitle: ["المواعيد القادمة والسابقة", "Upcoming and previous appointments"],
    actionLink: ["حجز موعد جديد", "Book an appointment", "/patient/appointments/new"],
    columns: [["الطبيب", "Doctor"], ["التخصص", "Specialty"], ["التاريخ", "Date"], ["الحالة", "Status"]],
    records: [[["Dr. Ahmed Mohamed", "Dr. Ahmed Mohamed"], ["قلب", "Cardiology"], ["2026-12-10", "2026-12-10"], ["مؤكد", "Confirmed"]], [["Dr. Salma Hassan", "Dr. Salma Hassan"], ["باطنة", "Internal Medicine"], ["2026-12-14", "2026-12-14"], ["قيد الانتظار", "Pending"]]]
  },
  patientHistory: {
    title: ["السجل الطبي", "Medical History"], subtitle: ["ملخص تجريبي للتاريخ المرضي", "Demo summary of medical history"],
    columns: [["التاريخ", "Date"], ["التشخيص", "Diagnosis"], ["ملاحظات", "Notes"]],
    records: [[["2026-11-20", "2026-11-20"], ["فحص دوري", "Routine checkup"], ["متابعة عامة", "General follow-up"]], [["2026-10-12", "2026-10-12"], ["زيارة متابعة", "Follow-up visit"], ["مراجعة الحالة", "Case review"]]]
  },
  patientFhir: {
    title: ["السجل الصحي FHIR", "FHIR Health Record"], subtitle: ["عرض توضيحي لموارد السجل الصحي", "Sample view of health record resources"],
    columns: [["نوع المورد", "Resource"], ["الوصف", "Description"], ["الحالة", "Status"]],
    records: [[["Patient", "Patient"], ["بيانات المريض الأساسية", "Basic patient information"], ["مثال توضيحي", "Sample"]], [["Observation", "Observation"], ["نتائج القياسات والتحاليل", "Measurements and lab results"], ["مثال توضيحي", "Sample"]], [["MedicationRequest", "MedicationRequest"], ["طلبات الأدوية", "Medication requests"], ["مثال توضيحي", "Sample"]]]
  },
  patientLabs: {
    title: ["نتائج التحاليل", "Lab Results"], subtitle: ["نتائج تجريبية للعرض فقط", "Sample results for display only"],
    columns: [["التحليل", "Test"], ["النتيجة", "Result"], ["التاريخ", "Date"], ["الحالة", "Status"]],
    records: [[["CBC", "CBC"], ["ضمن المعدل الطبيعي", "Within normal range"], ["2026-12-02", "2026-12-02"], ["مكتمل", "Completed"]], [["Blood Glucose", "Blood Glucose"], ["105 mg/dL", "105 mg/dL"], ["2026-11-28", "2026-11-28"], ["مكتمل", "Completed"]], [["Vitamin D", "Vitamin D"], ["قيد المراجعة", "Under review"], ["2026-12-05", "2026-12-05"], ["قيد الانتظار", "Pending"]]]
  },
  patientMeds: {
    title: ["الأدوية", "Medications"], subtitle: ["قائمة الأدوية وجدول الجرعات التجريبي", "Sample medication list and dosage schedule"],
    columns: [["الدواء", "Medication"], ["الجرعة", "Dose"], ["التكرار", "Frequency"], ["المدة", "Duration"]],
    records: [[["Paracetamol", "Paracetamol"], ["500 mg", "500 mg"], ["مرتين يوميًا", "Twice daily"], ["5 أيام", "5 days"]], [["Vitamin D", "Vitamin D"], ["1000 IU", "1000 IU"], ["مرة يوميًا", "Once daily"], ["14 يومًا", "14 days"]]]
  },
  patientDoctors: {
    title: ["الأطباء", "Doctors"], subtitle: ["تعرف على الأطباء المتاحين", "Meet available doctors"],
    columns: [["الطبيب", "Doctor"], ["التخصص", "Specialty"], ["مواعيد متاحة", "Availability"]],
    records: [[["Dr. Ahmed Mohamed", "Dr. Ahmed Mohamed"], ["أمراض القلب", "Cardiology"], ["الأحد والثلاثاء", "Sunday and Tuesday"]], [["Dr. Salma Hassan", "Dr. Salma Hassan"], ["طب الأطفال", "Pediatrics"], ["الاثنين والأربعاء", "Monday and Wednesday"]]]
  },
  patientNotifications: {
    title: ["الإشعارات", "Notifications"], subtitle: ["تنبيهات تجريبية للعرض", "Sample notifications"],
    columns: [["الإشعار", "Notification"], ["التاريخ", "Date"], ["الحالة", "Status"]],
    records: [[["تم تأكيد موعدك القادم", "Your next appointment was confirmed"], ["2026-12-08", "2026-12-08"], ["جديد", "New"]], [["نتيجة تحليل جديدة متاحة", "A new lab result is available"], ["2026-12-06", "2026-12-06"], ["مقروء", "Read"]]]
  },
  patientProfile: {
    title: ["الملف الشخصي", "My Profile"], subtitle: ["تعديل بيانات الحساب التجريبية", "Edit demo account details"], profile: true
  },
  patientBook: {
    title: ["حجز موعد جديد", "Book an Appointment"], subtitle: ["املأ البيانات لإرسال طلب حجز تجريبي", "Fill in the details to create a demo booking request"], booking: true
  }
};

function WorkspacePage({ page }) {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const data = pageData[page];
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const records = data.records || [];
  const [profile, setProfile] = useState({ name: "Ahmed Mohamed", email: "ahmed@example.com", phone: "01012345678" });
  const [settings, setSettings] = useState({ notifications: true, reminders: true, publicProfile: false });

  const getText = (pair) => pair[isArabic ? 0 : 1];
  const filteredRecords = records.filter((record) => record.some((item) => item[0].toLowerCase().includes(search.toLowerCase()) || item[1].toLowerCase().includes(search.toLowerCase())));

  const handleBooking = (event) => {
    event.preventDefault();
    setNotice(isArabic ? "تم إنشاء طلب الحجز في واجهة العرض فقط. لم يتم إرساله إلى السيرفر." : "The booking request was created in this demo page only. It was not sent to the server.");
    event.target.reset();
  };

  const handleProfile = (event) => {
    event.preventDefault();
    setNotice(isArabic ? "تم تحديث البيانات في واجهة العرض فقط." : "Profile updated in this demo page only.");
  };

  const handleSettings = () => {
    setNotice(isArabic ? "تم حفظ التفضيلات في واجهة العرض فقط." : "Preferences saved in this demo page only.");
  };

  return (
    <div className="workspace-page">
      <PageHeader title={getText(data.title)} subtitle={getText(data.subtitle)} action={data.actionLink ? <Link className="btn btn-primary" to={data.actionLink[2]}><i className="bi bi-plus-lg me-2"></i>{getText(data.actionLink)}</Link> : null} />

      {data.note && <div className="alert alert-info"><i className="bi bi-info-circle me-2"></i>{getText(data.note)}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {data.stats && <div className="row g-3 mb-4">{data.stats.map((item) => <div className="col-12 col-sm-6 col-xl-3" key={item[1]}><div className="card-box p-3 h-100"><div className="d-flex justify-content-between align-items-center"><span className="text-secondary">{getText(item)}</span><i className={`bi ${item[3]} fs-4 text-primary`}></i></div><h3 className="mt-3 mb-0">{item[2]}</h3></div></div>)}</div>}

      {data.links && <div className="row g-3 mb-4">{data.links.map((item) => <div className="col-12 col-sm-6 col-xl-3" key={item[2]}><Link to={item[2]} className="card-box p-3 d-flex align-items-center gap-3 text-decoration-none"><i className={`bi ${item[3]} fs-3 text-primary`}></i><span className="fw-semibold">{getText(item)}</span></Link></div>)}</div>}

      {data.booking && <div className="card-box p-3 p-md-4"><form onSubmit={handleBooking}><div className="row g-3"><div className="col-md-6"><label className="form-label">{isArabic ? "اسم الطبيب" : "Doctor name"}</label><select className="form-select" required defaultValue=""><option value="">{isArabic ? "اختر الطبيب" : "Choose a doctor"}</option><option>Dr. Ahmed Mohamed</option><option>Dr. Salma Hassan</option></select></div><div className="col-md-6"><label className="form-label">{isArabic ? "نوع الزيارة" : "Visit type"}</label><select className="form-select"><option>{isArabic ? "كشف جديد" : "New visit"}</option><option>{isArabic ? "متابعة" : "Follow-up"}</option></select></div><div className="col-md-6"><label className="form-label">{isArabic ? "التاريخ" : "Date"}</label><input type="date" className="form-control" min={todayISO()} required /></div><div className="col-md-6"><label className="form-label">{isArabic ? "الوقت" : "Time"}</label><select className="form-select"><option>10:00 AM</option><option>12:00 PM</option><option>02:00 PM</option></select></div><div className="col-12"><label className="form-label">{isArabic ? "سبب الزيارة" : "Reason for visit"}</label><textarea className="form-control" rows="3" placeholder={isArabic ? "اكتب سبب الزيارة" : "Enter the reason for your visit"}></textarea></div><div className="col-12"><button className="btn btn-primary" type="submit">{isArabic ? "إرسال طلب الحجز التجريبي" : "Submit demo booking"}</button></div></div></form></div>}

      {data.profile && <div className="card-box p-3 p-md-4"><form onSubmit={handleProfile}><div className="row g-3">{[["name", "الاسم", "Full name"], ["email", "البريد الإلكتروني", "Email"], ["phone", "رقم الهاتف", "Phone"]].map((field) => <div className="col-md-6" key={field[0]}><label className="form-label">{isArabic ? field[1] : field[2]}</label><input className="form-control" name={field[0]} type={field[0] === "email" ? "email" : "text"} value={profile[field[0]]} onChange={(event) => setProfile({ ...profile, [field[0]]: event.target.value })} required /></div>)}</div><button className="btn btn-primary mt-3" type="submit">{isArabic ? "حفظ التعديلات" : "Save changes"}</button></form></div>}

      {data.settings && <div className="card-box p-3 p-md-4"><h5 className="mb-3">{isArabic ? "تفضيلات المنصة" : "Platform preferences"}</h5>{[["notifications", "تفعيل الإشعارات", "Enable notifications"], ["reminders", "تذكير بالمواعيد", "Appointment reminders"], ["publicProfile", "إظهار الملف الشخصي", "Show public profile"]].map((item) => <div className="form-check form-switch mb-3" key={item[0]}><input className="form-check-input" type="checkbox" checked={settings[item[0]]} onChange={(event) => setSettings({ ...settings, [item[0]]: event.target.checked })} id={item[0]} /><label className="form-check-label" htmlFor={item[0]}>{isArabic ? item[1] : item[2]}</label></div>)}<button className="btn btn-primary" onClick={handleSettings}>{isArabic ? "حفظ التفضيلات" : "Save preferences"}</button></div>}

      {data.columns && <div className="card-box p-3 p-md-4"><div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-3"><div><h5 className="mb-1">{isArabic ? "السجلات" : "Records"}</h5><p className="small text-secondary mb-0">{isArabic ? "يمكنك البحث داخل البيانات المعروضة" : "Search through the displayed records"}</p></div><div className="input-group" style={{ maxWidth: "340px" }}><span className="input-group-text bg-white"><i className="bi bi-search"></i></span><input className="form-control" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isArabic ? "بحث..." : "Search..."} /></div></div><div className="table-responsive"><table className="table align-middle"><thead><tr>{data.columns.map((column, index) => <th key={index}>{getText(column)}</th>)}</tr></thead><tbody>{filteredRecords.map((record, rowIndex) => <tr key={rowIndex}>{record.map((value, columnIndex) => <td key={columnIndex}>{getText(value)}</td>)}</tr>)}</tbody></table>{filteredRecords.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج مطابقة." : "No matching records found."}</p>}</div></div>}
    </div>
  );
}

export default WorkspacePage;
