
import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import ToggleButtons from "../../components/ToggleButtons.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import teamImg from "../../assets/team.jpg";

const roles = [
  {
    key: "patient",
    icon: "bi-heart-pulse",
    number: "01",
  },
  {
    key: "doctor",
    icon: "bi-person-heart",
    number: "02",
  },
  {
    key: "admin",
    icon: "bi-shield-check",
    number: "03",
  },
];

function RoleSelect() {
  const { t, dir } = useLanguage();

  return (
    <div
      className="role-page"
      dir={dir}
      style={{ "--page-img": `url(${teamImg})` }}
    >
      <div className="container py-4">
        <nav className="d-flex justify-content-between align-items-center">
          <div className="bg-white rounded-3 px-3 py-2 shadow-sm">
            <Logo />
          </div>

          <ToggleButtons light />
        </nav>
      </div>

      <main className="container py-5">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 650 }}>
          <span className="badge bg-white text-danger px-3 py-2 mb-3">
            <i className="bi bi-heart-pulse me-2"></i>
            SHIFA HEALTHCARE
          </span>

          <h1 className="text-white fw-bold mb-3">
            {t("roles.title")}
          </h1>

          <p className="text-white-50 fs-5 mb-0">
            {t("roles.subtitle")}
          </p>
        </div>

        <div className="row g-4 justify-content-center">
          {roles.map((role) => (
            <div className="col-md-6 col-lg-4" key={role.key}>
              <Link
                to={`/login/${role.key}`}
                className="role-card card-box h-100 text-decoration-none d-flex flex-column"
              >
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <span className="feature-icon">
                    <i className={`bi ${role.icon}`}></i>
                  </span>

                  <span className="text-secondary fw-semibold">
                    {role.number}
                  </span>
                </div>

                <h3 className="fw-bold mb-2">
                  {t(`roles.${role.key}Title`)}
                </h3>

                <p className="text-secondary mb-4">
                  {t(`roles.${role.key}Text`)}
                </p>

                <div className="mt-auto d-flex align-items-center justify-content-between">
                  <span className="fw-semibold" style={{ color: "var(--primary)" }}>
                    {t("roles.next")}
                  </span>

                  <span className="role-arrow">
                    <i
                      className={`bi ${
                        dir === "rtl"
                          ? "bi-arrow-left"
                          : "bi-arrow-right"
                      }`}
                    ></i>
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-5">
          <Link
            to="/"
            className="text-white text-decoration-none"
          >
            <i className="bi bi-arrow-left me-2"></i>
            {dir === "rtl" ? "العودة للرئيسية" : "Back to Home"}
          </Link>
        </div>
      </main>
    </div>
  );
}

export default RoleSelect;
