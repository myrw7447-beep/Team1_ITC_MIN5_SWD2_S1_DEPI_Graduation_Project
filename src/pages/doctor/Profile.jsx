
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Profile() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const initialProfile = {
    name: "د. أحمد محمد",
    email: "ahmed.doctor@example.com",
    phone: "01012345678",
    specialty: "أمراض القلب",
    experience: "8",
    address: "المنيا، مصر",
    bio: "Experienced doctor focused on providing quality healthcare and patient support.",
  };

  const [profile, setProfile] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveProfile = (e) => {
    e.preventDefault();
    setSavedProfile(profile);
    setIsEditing(false);
    setMessage(
      isArabic
        ? "تم حفظ التعديلات بنجاح."
        : "Profile updated successfully."
    );
  };

  const cancelEditing = () => {
    setProfile(savedProfile);
    setIsEditing(false);
    setMessage("");
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const changePassword = (e) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 8) {
      setMessage(
        isArabic
          ? "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل."
          : "New password must be at least 8 characters."
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage(
        isArabic
          ? "كلمتا المرور غير متطابقتين."
          : "Passwords do not match."
      );
      return;
    }

    setMessage(
      isArabic
        ? "تم تحديث كلمة المرور بنجاح."
        : "Password updated successfully."
    );

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowPasswordForm(false);
  };

  return (
    <div className="doctor-profile-page">
      <PageHeader
        title={isArabic ? "الملف الشخصي" : "My Profile"}
        subtitle={
          isArabic
            ? "عرض وإدارة بياناتك الشخصية والمهنية"
            : "View and manage your personal and professional information"
        }
      />

      {message && (
        <div
          className="alert alert-info alert-dismissible fade show"
          role="alert"
        >
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
            aria-label="Close"
          ></button>
        </div>
      )}

      
      <div className="card-box p-3 p-md-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-center gap-4">
          <div
            className="rounded-circle d-flex justify-content-center align-items-center flex-shrink-0"
            style={{
              width: "110px",
              height: "110px",
              backgroundColor: "var(--primary-soft)",
              color: "var(--primary)",
              fontSize: "42px",
            }}
          >
            <i className="bi bi-person-fill"></i>
          </div>

          <div className="text-center text-md-start flex-grow-1">
            <h4 className="mb-1">{profile.name}</h4>
            <p className="text-secondary mb-2">
              {profile.specialty}
            </p>
            <span className="status-badge badge-confirmed">
              <i className="bi bi-patch-check-fill me-1"></i>
              {isArabic ? "طبيب" : "Doctor"}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => {
              setIsEditing(true);
              setMessage("");
            }}
          >
            <i className="bi bi-pencil me-2"></i>
            {isArabic ? "تعديل الملف الشخصي" : "Edit Profile"}
          </button>
        </div>
      </div>

      
      <div className="card-box p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h5 className="mb-1">
              {isArabic ? "المعلومات الشخصية" : "Personal Information"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "بياناتك الأساسية ومعلومات التواصل"
                : "Your basic details and contact information"}
            </p>
          </div>
          <i className="bi bi-person-lines-fill fs-4 text-secondary"></i>
        </div>

        <form onSubmit={saveProfile}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "الاسم بالكامل" : "Full Name"}
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={profile.name}
                onChange={handleProfileChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "البريد الإلكتروني" : "Email Address"}
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={profile.email}
                onChange={handleProfileChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "رقم الهاتف" : "Phone Number"}
              </label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                value={profile.phone}
                onChange={handleProfileChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "التخصص الطبي" : "Medical Specialty"}
              </label>
              <input
                type="text"
                name="specialty"
                className="form-control"
                value={profile.specialty}
                onChange={handleProfileChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "سنوات الخبرة" : "Years of Experience"}
              </label>
              <input
                type="number"
                name="experience"
                className="form-control"
                min="0"
                value={profile.experience}
                onChange={handleProfileChange}
                disabled={!isEditing}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                {isArabic ? "العنوان" : "Address"}
              </label>
              <input
                type="text"
                name="address"
                className="form-control"
                value={profile.address}
                onChange={handleProfileChange}
                disabled={!isEditing}
              />
            </div>

            <div className="col-12">
              <label className="form-label">
                {isArabic ? "نبذة تعريفية" : "Professional Bio"}
              </label>
              <textarea
                name="bio"
                className="form-control"
                rows="4"
                value={profile.bio}
                onChange={handleProfileChange}
                disabled={!isEditing}
              ></textarea>
            </div>

            {isEditing && (
              <div className="col-12 d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light border"
                  onClick={cancelEditing}
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>

                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>
                  {isArabic ? "حفظ التغييرات" : "Save Changes"}
                </button>
              </div>
            )}
          </div>
        </form>
      </div>

      
      <div className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h5 className="mb-1">
              {isArabic ? "أمان الحساب" : "Account Security"}
            </h5>
            <p className="text-secondary small mb-0">
              {isArabic
                ? "إدارة كلمة المرور الخاصة بحسابك"
                : "Manage your account password"}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => {
              setShowPasswordForm(!showPasswordForm);
              setMessage("");
            }}
          >
            <i className="bi bi-lock me-2"></i>
            {showPasswordForm
              ? isArabic
                ? "إلغاء"
                : "Cancel"
              : isArabic
                ? "تغيير كلمة المرور"
                : "Change Password"}
          </button>
        </div>

        {showPasswordForm && (
          <form onSubmit={changePassword} className="mt-4">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">
                  {isArabic ? "كلمة المرور الحالية" : "Current Password"}
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  className="form-control"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  {isArabic ? "كلمة المرور الجديدة" : "New Password"}
                </label>
                <input
                  type="password"
                  name="newPassword"
                  className="form-control"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  minLength="8"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  {isArabic ? "تأكيد كلمة المرور" : "Confirm Password"}
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  minLength="8"
                  required
                />
              </div>

              <div className="col-12 d-flex justify-content-end">
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-shield-lock me-2"></i>
                  {isArabic ? "تحديث كلمة المرور" : "Update Password"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Profile;
