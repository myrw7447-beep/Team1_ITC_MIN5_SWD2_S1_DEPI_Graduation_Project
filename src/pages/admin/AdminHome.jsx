import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function AdminHome() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const stats = [
    { title: ["إجمالي المستخدمين", "Total Users"], number: "248", icon: "bi-people" },
    { title: ["الأطباء", "Doctors"], number: "32", icon: "bi-person-heart" },
    { title: ["المرضى", "Patients"], number: "210", icon: "bi-person" },
    { title: ["المواعيد", "Appointments"], number: "86", icon: "bi-calendar-check" },
  ];

  const links = [
    { title: ["إدارة المرضى", "Manage Patients"], path: "/admin/patients", icon: "bi-people" },
    { title: ["إدارة الأطباء", "Manage Doctors"], path: "/admin/doctors", icon: "bi-person-heart" },
    { title: ["المواعيد", "Appointments"], path: "/admin/appointments", icon: "bi-calendar3" },
    { title: ["المستخدمون والأدوار", "Users & Roles"], path: "/admin/users", icon: "bi-shield-check" },
  ];

  return (
    <div>
      <PageHeader
        title={isArabic ? "الرئيسية" : "Dashboard"}
        subtitle={
          isArabic
            ? "نظرة عامة على منصة شفا"
            : "Shifa platform overview"
        }
      />

      <div className="row g-3 mb-4">
        {stats.map((item) => (
          <div className="col-12 col-sm-6 col-xl-3" key={item.title[1]}>
            <div className="card-box p-3 h-100">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-secondary">
                  {item.title[isArabic ? 0 : 1]}
                </span>
                <i className={`bi ${item.icon} fs-4 text-primary`}></i>
              </div>
              <h3 className="mt-3 mb-0">{item.number}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        {links.map((item) => (
          <div className="col-12 col-sm-6 col-xl-3" key={item.path}>
            <Link
              to={item.path}
              className="card-box p-3 d-flex align-items-center gap-3 text-decoration-none"
            >
              <i className={`bi ${item.icon} fs-3 text-primary`}></i>
              <span className="fw-semibold">
                {item.title[isArabic ? 0 : 1]}
              </span>
            </Link>
          </div>
        ))}
      </div>

      <div className="card-box p-3 p-md-4">
        <h5 className="mb-3">
          {isArabic ? "ملخص النشاط" : "Activity Summary"}
        </h5>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>{isArabic ? "النشاط" : "Activity"}</th>
                <th>{isArabic ? "العدد" : "Count"}</th>
                <th>{isArabic ? "الفترة" : "Period"}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{isArabic ? "المواعيد" : "Appointments"}</td>
                <td>18</td>
                <td>{isArabic ? "اليوم" : "Today"}</td>
              </tr>
              <tr>
                <td>{isArabic ? "المستخدمون الجدد" : "New Users"}</td>
                <td>12</td>
                <td>{isArabic ? "هذا الأسبوع" : "This Week"}</td>
              </tr>
              <tr>
                <td>{isArabic ? "طلبات الانتظار" : "Pending Requests"}</td>
                <td>7</td>
                <td>{isArabic ? "حاليًا" : "Now"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminHome;
