// Converts API documents into the shapes the UI pages were built around.

const NOT_PROVIDED = ["غير متوفر", "Not provided"];

const GENDER_LABELS = {
  male: "Male",
  female: "Female",
  other: "Other",
  unknown: "Unknown",
};

const LAB_RESULT_LABELS = {
  normal: ["طبيعي", "Normal"],
  high: ["مرتفع", "High"],
  low: ["منخفض", "Low"],
  pending: ["قيد الانتظار", "Pending"],
};

export function getAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return null;

  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Patient document from /doctor/patients or /patients/:id -> doctor UI shape.
// Fields the backend does not store yet are filled with placeholders.
export function toDoctorPatient(patient) {
  const user = patient.user || {};
  const name = user.name || "—";
  const age = getAge(patient.dateOfBirth);

  return {
    id: patient.id,
    name: [name, name],
    age: age ?? "—",
    gender: GENDER_LABELS[patient.gender] || "Unknown",
    phone: "",
    email: user.email || "",
    bloodType: patient.bloodType || "—",
    condition: NOT_PROVIDED,
    chronic: false,
    status: user.isActive === false ? "Inactive" : "Active",
    lastVisit: "—",
    address: NOT_PROVIDED,
    allergies: NOT_PROVIDED,
    medicalHistory: NOT_PROVIDED,
  };
}

// LabResult document -> lab card shape. Status colors come from the server's `status`.
export function toLabTest(lab) {
  const status = LAB_RESULT_LABELS[lab.status] ? lab.status : "normal";
  const [arabicResult, englishResult] = LAB_RESULT_LABELS[status];
  const hasNumbers = typeof lab.value === "number";
  const valueText = hasNumbers ? `${lab.value} ${lab.unit || ""}`.trim() : lab.valueText || "—";
  const hasRange = typeof lab.referenceMin === "number" && typeof lab.referenceMax === "number";
  const range = hasRange ? `${lab.referenceMin} – ${lab.referenceMax} ${lab.unit || ""}`.trim() : "";

  return {
    id: lab.id,
    name: lab.testName,
    arabicName: lab.testName,
    date: formatDate(lab.date),
    result: englishResult,
    arabicResult,
    value: range ? `${valueText} (Ref: ${range})` : valueText,
    arabicValue: range ? `${valueText} (المرجع: ${range})` : valueText,
    status,
  };
}

const APPOINTMENT_STATUS = {
  scheduled: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

const pad = (n) => String(n).padStart(2, "0");

// Appointment document -> appointment card shape (date/time in local time).
export function toAppointment(appointment) {
  const date = new Date(appointment.date);
  const valid = !Number.isNaN(date.getTime());

  return {
    id: appointment.id,
    doctor: appointment.doctor?.name || "—",
    reason: appointment.reason,
    date: valid ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : "",
    time: valid ? `${pad(date.getHours())}:${pad(date.getMinutes())}` : "",
    status: APPOINTMENT_STATUS[appointment.status] || "Confirmed",
  };
}

// Medication document -> medication card shape.
export function toMedication(medication) {
  return {
    id: medication.id,
    name: medication.name,
    dosage: medication.dose,
    frequency: medication.frequency,
    doctor: medication.doctor?.name || "",
    startDate: medication.startDate ? medication.startDate.slice(0, 10) : "",
    endDate: medication.endDate ? medication.endDate.slice(0, 10) : "",
    status: medication.isActive ? "Active" : "Stopped",
  };
}

// ---------- Doctor pages: notes, prescriptions, lab results ----------

// Local calendar date (YYYY-MM-DD) for <input type="date">.
export function toDateInput(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Date from <input type="date"> -> ISO string at local noon, so the day never shifts across time zones.
export function dateToISO(dateInput) {
  return new Date(`${dateInput}T12:00:00`).toISOString();
}

const patientName = (record) => record.patient?.user?.name || "—";

export function toDoctorNote(note) {
  return {
    id: note.id,
    patientId: note.patient?.id || "",
    patient: patientName(note),
    date: toDateInput(note.date || note.createdAt),
    title: note.title || "",
    description: note.text,
    doctor: note.doctor?.name || "",
  };
}

export const noteToPayload = (form) => ({
  title: form.title.trim(),
  text: form.description.trim(),
  date: dateToISO(form.date),
});

export function toDoctorPrescription(med) {
  return {
    id: med.id,
    patientId: med.patient?.id || "",
    patient: patientName(med),
    medication: med.name,
    dosage: med.dose,
    frequency: med.frequency,
    duration: med.duration || "",
    date: toDateInput(med.startDate),
    status: med.isActive ? "Active" : "Completed",
  };
}

export const prescriptionToPayload = (form) => ({
  name: form.medication.trim(),
  dose: form.dosage.trim(),
  frequency: form.frequency.trim(),
  duration: form.duration.trim(),
  startDate: dateToISO(form.date),
  isActive: form.status === "Active",
});

export function toDoctorLab(lab) {
  const status = lab.status || "normal";
  const hasNumbers = typeof lab.value === "number";

  return {
    id: lab.id,
    patientId: lab.patient?.id || "",
    patient: patientName(lab),
    testName: lab.testName,
    result: status.charAt(0).toUpperCase() + status.slice(1),
    value: lab.valueText || (hasNumbers ? `${lab.value} ${lab.unit || ""}`.trim() : "—"),
    date: toDateInput(lab.date),
    status: lab.state === "pending" ? "Pending" : "Completed",
  };
}

// The server computes the status itself when numeric values exist; the form's
// Normal/High/Low choice is used as the doctor's manual status otherwise.
export const labToPayload = (form) => ({
  testName: form.testName.trim(),
  valueText: form.value.trim(),
  date: dateToISO(form.date),
  state: form.status.toLowerCase(),
  ...(form.result !== "Pending" ? { status: form.result.toLowerCase() } : {}),
});

// ---------- FHIR explorer (doctor) ----------

const FHIR_GENDER = { male: "Male", female: "Female", other: "Other", unknown: "Unknown" };

function observationValue(resource) {
  if (resource.valueQuantity) {
    return `${resource.valueQuantity.value} ${resource.valueQuantity.unit || ""}`.trim();
  }
  return resource.valueString || "—";
}

// One patient's FHIR Patient resource + Observation/MedicationRequest bundles -> table rows.
export function fhirResources(patientName, patientResource, observations, medicationRequests) {
  const rows = [
    {
      id: patientResource.id,
      patient: patientName,
      resourceType: "Patient",
      description: "Patient demographic information",
      date: "—",
      status: "Active",
      details: {
        "Patient ID": patientResource.id,
        Name: patientName,
        Gender: FHIR_GENDER[patientResource.gender] || "Unknown",
        ...(patientResource.birthDate ? { "Birth Date": patientResource.birthDate } : {}),
      },
    },
  ];

  (observations.entry || []).forEach(({ resource }) => {
    const range = resource.referenceRange?.[0];
    rows.push({
      id: resource.id,
      patient: patientName,
      resourceType: "Observation",
      description: "Laboratory result",
      date: toDateInput(resource.effectiveDateTime),
      status: resource.status === "final" ? "Completed" : "Active",
      details: {
        "Resource ID": resource.id,
        Patient: patientName,
        Type: resource.code?.text || "—",
        Value: observationValue(resource),
        ...(range ? { "Reference Range": `${range.low?.value} – ${range.high?.value}` } : {}),
        Date: toDateInput(resource.effectiveDateTime),
      },
    });
  });

  (medicationRequests.entry || []).forEach(({ resource }) => {
    const status = resource.status === "active" ? "Active" : "Completed";
    rows.push({
      id: resource.id,
      patient: patientName,
      resourceType: "MedicationRequest",
      description: "Medication prescription record",
      date: toDateInput(resource.authoredOn),
      status,
      details: {
        "Resource ID": resource.id,
        Patient: patientName,
        Medication: resource.medicationCodeableConcept?.text || "—",
        Dosage: resource.dosageInstruction?.[0]?.text || "—",
        Status: status,
      },
    });
  });

  return rows;
}
