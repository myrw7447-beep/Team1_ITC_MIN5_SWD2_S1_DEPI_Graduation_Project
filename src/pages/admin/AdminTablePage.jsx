import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

const pageData = {
  patients: {
    title: ["المرضى", "Patients"],
    subtitle: ["إدارة بيانات المرضى", "Manage patient information"],
    columns: [["الاسم", "Name"], ["البريد الإلكتروني", "Email"], ["رقم الهاتف", "Phone"], ["الحالة", "Status"]],
    rows: [["أحمد محمد", "Ahmed Mohamed", "ahmed@example.com", "01012345678", "نشط", "Active"], ["سارة علي", "Sara Ali", "sara@example.com", "01023456789", "نشط", "Active"], ["منى حسن", "Mona Hassan", "mona@example.com", "01034567890", "غير نشط", "Inactive"], ["عمر خالد", "Omar Khaled", "omar@example.com", "01045678901", "نشط", "Active"]]
  },
  doctors: {
    title: ["الأطباء", "Doctors"],
    subtitle: ["إدارة حسابات الأطباء", "Manage doctor accounts"],
    columns: [["الطبيب", "Doctor"], ["التخصص", "Specialty"], ["البريد الإلكتروني", "Email"], ["الحالة", "Status"]],
    rows: [["د. أحمد محمد", "Dr. Ahmed Mohamed", "قلب", "Cardiology", "ahmed.doc@example.com", "ahmed.doc@example.com", "نشط", "Active"], ["د. سلمى حسن", "Dr. Salma Hassan", "أطفال", "Pediatrics", "salma.doc@example.com", "salma.doc@example.com", "نشط", "Active"], ["د. عمر علي", "Dr. Omar Ali", "جلدية", "Dermatology", "omar.doc@example.com", "omar.doc@example.com", "قيد المراجعة", "Pending"]]
  },
  appointments: {
    title: ["المواعيد", "Appointments"],
    subtitle: ["متابعة مواعيد المرضى", "Manage patient appointments"],
    columns: [["المريض", "Patient"], ["الطبيب", "Doctor"], ["التاريخ", "Date"], ["الوقت", "Time"], ["الحالة", "Status"]],
    rows: [["أحمد محمد", "Ahmed Mohamed", "د. أحمد محمد", "Dr. Ahmed Mohamed", "24 ديسمبر 2026", "Dec 24, 2026", "10:00 ص", "10:00 AM", "مؤكد", "Confirmed"], ["سارة علي", "Sara Ali", "د. سلمى حسن", "Dr. Salma Hassan", "25 ديسمبر 2026", "Dec 25, 2026", "12:30 م", "12:30 PM", "قيد الانتظار", "Pending"], ["منى حسن", "Mona Hassan", "د. عمر علي", "Dr. Omar Ali", "26 ديسمبر 2026", "Dec 26, 2026", "01:30 م", "01:30 PM", "ملغي", "Cancelled"]]
  },
  users: {
    title: ["المستخدمون والأدوار", "Users & Roles"],
    subtitle: ["إدارة حسابات المستخدمين وصلاحياتهم", "Manage user accounts and roles"],
    columns: [["المستخدم", "User"], ["البريد الإلكتروني", "Email"], ["الدور", "Role"], ["الحالة", "Status"]],
    rows: [["أحمد محمد", "Ahmed Mohamed", "ahmed@example.com", "ahmed@example.com", "مريض", "Patient", "نشط", "Active"], ["د. أحمد محمد", "Dr. Ahmed Mohamed", "ahmed.doc@example.com", "ahmed.doc@example.com", "طبيب", "Doctor", "نشط", "Active"], ["مدير النظام", "System Admin", "admin@shifa.com", "admin@shifa.com", "مدير", "Admin", "نشط", "Active"]]
  },
  activity: {
    title: ["سجل النشاط", "Activity Log"],
    subtitle: ["متابعة الأنشطة التي تمت على النظام", "Review activities across the system"],
    columns: [["العملية", "Action"], ["المستخدم", "User"], ["الدور", "Role"], ["الوقت", "Time"], ["عنوان IP", "IP"]],
    rows: [["عرض ملف مريض", "Viewed patient record", "د. أحمد محمد", "Dr. Ahmed Mohamed", "طبيب", "Doctor", "منذ ساعة", "1 hour ago", "156.214.xx"], ["تعديل ملف شخصي", "Updated profile", "سارة علي", "Sara Ali", "مريض", "Patient", "منذ ساعتين", "2 hours ago", "156.214.xx"], ["إنشاء مستخدم", "Created user", "مدير النظام", "System Admin", "مدير", "Admin", "منذ ثلاث ساعات", "3 hours ago", "156.214.xx"]]
  }
};

function AdminTablePage({ page }) {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const data = pageData[page];
  const [search, setSearch] = useState("");
  const rows = data.rows.filter((row) =>
    row.some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div>
      <PageHeader title={data.title[isArabic ? 0 : 1]} subtitle={data.subtitle[isArabic ? 0 : 1]} />
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-3">
          <h5 className="mb-0">{isArabic ? "كل السجلات" : "All Records"}</h5>
          <div className="input-group" style={{ maxWidth: "340px" }}>
            <span className="input-group-text"><i className="bi bi-search"></i></span>
            <input className="form-control" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isArabic ? "ابحث هنا..." : "Search here..."} />
          </div>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {data.columns.map((column) => (
                  <th key={column[1]}>{column[isArabic ? 0 : 1]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {data.columns.map((column, columnIndex) => (
                    <td key={column[1]}>
                      {row[columnIndex * 2 + (isArabic ? 0 : 1)]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد نتائج" : "No results found"}</p>}
        </div>
      </div>
    </div>
  );
}

export default AdminTablePage;
