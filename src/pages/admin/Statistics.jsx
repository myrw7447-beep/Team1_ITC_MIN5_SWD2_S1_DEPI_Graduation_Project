import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Statistics() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const stats = [
    { title: ["المستخدمون", "Users"], number: "248", width: "100%" },
    {
      title: ["المواعيد المكتملة", "Completed Appointments"],
      number: "64",
      width: "72%",
    },
    {
      title: ["الأطباء النشطون", "Active Doctors"],
      number: "29",
      width: "86%",
    },
    {
      title: ["طلبات الانتظار", "Pending Requests"],
      number: "7",
      width: "28%",
    },
  ];

  return (
    <div>
      <PageHeader
        title={isArabic ? "الإحصائيات" : "Statistics"}
        subtitle={
          isArabic
            ? "إحصائيات ومؤشرات المنصة"
            : "Platform statistics and indicators"
        }
      />

      <div className="row g-3">
        {stats.map((item) => (
          <div className="col-12 col-md-6" key={item.title[1]}>
            <div className="card-box p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0">
                  {item.title[isArabic ? 0 : 1]}
                </h6>
                <h4 className="mb-0">{item.number}</h4>
              </div>

              <div className="progress" style={{ height: "8px" }}>
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{ width: item.width }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Statistics;
