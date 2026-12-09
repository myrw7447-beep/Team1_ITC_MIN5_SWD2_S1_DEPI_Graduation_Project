import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout.jsx";
import patientImg from "../../assets/patient-hero.jpg";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Register() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirm) {
      setError(t("register.required"));
      return;
    }
    if (password.length < 8) {
      setError(t("register.short"));
      return;
    }
    if (password !== confirm) {
      setError(t("register.mismatch"));
      return;
    }
    login({ name, email, role: "patient" }, "mock-token");
    navigate("/patient");
  };

  return (
    <AuthLayout image={patientImg} position="center">
      <h2 className="mb-1">{t("register.title")}</h2>
      <p className="text-secondary mb-4">{t("register.subtitle")}</p>

      <form onSubmit={handleSubmit}>
        <label className="form-label fw-semibold">{t("register.name")}</label>
        <input
          className="form-control mb-3"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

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
        <input
          type="password"
          className="form-control mb-3"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label className="form-label fw-semibold">{t("register.confirm")}</label>
        <input
          type="password"
          className="form-control mb-3"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <button type="submit" className="btn btn-primary w-100 py-2">{t("register.submit")}</button>
      </form>

      <p className="text-center text-secondary mt-4 mb-0">
        {t("register.haveAccount")} <Link to="/login/patient">{t("login.submit")}</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
