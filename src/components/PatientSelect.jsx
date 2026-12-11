function PatientSelect({ patients, value, onChange, disabled, isArabic }) {
  return (
    <select
      name="patient"
      className="form-select"
      value={value}
      onChange={onChange}
      disabled={disabled}
      required
    >
      <option value="">{isArabic ? "اختر المريض" : "Select patient"}</option>
      {patients.map((patient) => (
        <option key={patient.id} value={patient.id}>
          {patient.name}
        </option>
      ))}
    </select>
  );
}

export default PatientSelect;
