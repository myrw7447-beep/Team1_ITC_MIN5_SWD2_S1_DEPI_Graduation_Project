import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import ToggleButtons from "../../components/ToggleButtons.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import teamImg from "../../assets/team.jpg";

const roles = [
  { key: "patient", icon: "bi-heart-pulse" },
  { key: "doctor", icon: "bi-person-heart" },
  { key: "admin", icon: "bi-shield-check" },
];

function RoleSelect() {
  const { t, dir } = useLanguage();

  return (
    <div className="role-page" style={{ "--page-img": `url(${teamImg})` }}>
      <div className="container py-4 d-flex justify-content-between align-items-center">
        <div className="bg-white rounded-3 px-3 py-2">
          <Logo />
        </div>
        <ToggleButtons light />
      </div>

      <div className="container my-auto pb-5">
        <h1 className="text-white mb-1">{t("roles.title")}</h1>
        <p className="text-white-50 mb-4">{t("roles.subtitle")}</p>

        <div className="row g-3">
          {roles.map((r) => (
            <div className="col-md-4" key={r.key}>
              <Link to={"/login/" + r.key} className="card-box role-card h-100">
                <span className="feature-icon">
                  <i className={"bi " + r.icon}></i>
                </span>
                <h4>{t("roles." + r.key + "Title")}</h4>
                <p className="text-secondary">{t("roles." + r.key + "Text")}</p>
                <span style={{ color: "var(--primary)" }}>
                  {t("roles.next")} <i className={dir === "rtl" ? "bi bi-arrow-left" : "bi bi-arrow-right"}></i>
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RoleSelect;
