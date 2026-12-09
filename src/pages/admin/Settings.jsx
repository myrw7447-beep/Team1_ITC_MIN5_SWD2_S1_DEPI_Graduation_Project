import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Settings() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const [settings, setSettings] = useState({
    notifications: true,
    reminders: true,
    registration: true,
    maintenance: false,
  });

  const options = [
    ["notifications", "تفعيل الإشعارات", "Enable notifications"],
    ["reminders", "تذكير بالمواعيد", "Appointment reminders"],
    ["registration", "السماح بتسجيل مستخدمين جدد", "Allow new user registration"],
    ["maintenance", "وضع الصيانة", "Maintenance mode"],
  ];

  const handleChange = (name, checked) => {
    setSettings((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  return (
    <div>
      <PageHeader
        title={isArabic ? "الإعدادات" : "Settings"}
        subtitle={isArabic ? "إعدادات النظام العامة" : "General system settings"}
      />

      <div className="card-box p-3 p-md-4">
        <h5 className="mb-4">
          {isArabic ? "إعدادات النظام" : "System Settings"}
        </h5>

        {options.map((item) => (
          <div
            className="d-flex justify-content-between align-items-center border-bottom py-3"
            key={item[0]}
          >
            <label className="form-check-label" htmlFor={item[0]}>
              {isArabic ? item[1] : item[2]}
            </label>

            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id={item[0]}
                checked={settings[item[0]]}
                onChange={(event) =>
                  handleChange(item[0], event.target.checked)
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Settings;
