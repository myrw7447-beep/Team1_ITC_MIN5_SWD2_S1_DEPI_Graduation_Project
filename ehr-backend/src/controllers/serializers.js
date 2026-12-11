/**
 * Patient JSON for the frontend.
 * Contract fields stay as ids (user, doctors = ids) and we ADD readable info next to them:
 *   name, email            (from the populated user)
 *   doctorsInfo            (only when doctors were populated)
 */
exports.serializePatient = (patientDoc) => {
  const p = patientDoc.toJSON();
  const u = patientDoc.user && patientDoc.user._id ? patientDoc.user : null;
  const out = { ...p, user: String(u ? u._id : patientDoc.user) };
  if (u) {
    out.name = u.name;
    out.email = u.email;
  }
  const docsPopulated = patientDoc.doctors.length && patientDoc.doctors[0]._id;
  if (docsPopulated) {
    out.doctors = patientDoc.doctors.map((d) => String(d._id));
    out.doctorsInfo = patientDoc.doctors.map((d) => ({ id: String(d._id), name: d.name, email: d.email }));
  } else {
    out.doctors = patientDoc.doctors.map(String);
  }
  return out;
};
