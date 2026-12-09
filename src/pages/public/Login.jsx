import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout.jsx";
import doctorImg from "../../assets/doctor-hero.jpg";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

const roles = ["patient", "doctor", "admin"];

function Login() {
  const { role } = useParams();
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (!roles.includes(role)) return <Navigate to="/roles" />;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t("login.required"));
      return;
    }
    login({ name: email.split("@")[0], email, role }, "mock-token");
    navigate("/" + role);
  };

  return (
    <AuthLayout image={doctorImg} position="center 30%">
      <h2 className="mb-1">{t("login.title")}</h2>
      <p className="text-secondary mb-4">{t("login.subtitle", { role: t("role." + role) })}</p>

      <form onSubmit={handleSubmit}>
        <label className="form-label fw-semibold">{t("auth.email")}</label>
        <input
          type="email"
          className="form-control mb-3"
          required
          placeholder="name@domain.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="form-label fw-semibold">{t("auth.password")}</label>
        <div className="position-relative mb-3">
          <input
            type={showPassword ? "text" : "password"}
            className="form-control"
            required
            placeholder={t("auth.passwordPlaceholder")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="btn border-0 position-absolute top-50 translate-middle-y"
            style={{ insetInlineEnd: 4 }}
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
          </button>
        </div>

        <div className="d-flex justify-content-between mb-3">
          <label>
            <input type="checkbox" className="form-check-input me-2" />
            {t("login.remember")}
          </label>
          <Link to="/forgot-password">{t("login.forgot")}</Link>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <button type="submit" className="btn btn-primary w-100 py-2">{t("login.submit")}</button>
      </form>

      {role === "patient" && (
        <p className="text-center text-secondary mt-4 mb-0">
          {t("login.noAccount")} <Link to="/register">{t("login.register")}</Link>
        </p>
      )}
    </AuthLayout>
  );
}

export default Login;
