require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/database');
const {
  User,
  Patient,
  LabResult,
  Medication,
  Appointment,
  Note,
  AuditLog,
} = require('../models');
const calcLabStatus = require('../utils/calcLabStatus');

const DEFAULT_PASSWORD = process.env.SEED_PASSWORD || 'Demo@12345';

/**
 * Populate idempotent demo accounts and synthetic medical records.
 * Uses User.create so Mongoose bcrypt pre-save hooks hash passwords properly.
 * @param {string} [password]
 */
async function seedData(password = DEFAULT_PASSWORD) {
  await Promise.all(
    [User, Patient, LabResult, Medication, Appointment, Note, AuditLog].map((M) =>
      M.deleteMany({})
    )
  );

  const mk = (name, email, role) => User.create({ name, email, password, role });

  const admin = await mk('Demo Admin', 'admin@demo.com', 'admin');
  const d1 = await mk('Dr. Omar Hassan', 'doctor1@demo.com', 'doctor');
  const d2 = await mk('Dr. Salma Nabil', 'doctor2@demo.com', 'doctor');
  const u1 = await mk('Sara Ali', 'patient1@demo.com', 'patient');
  const u2 = await mk('Ahmed Mostafa', 'patient2@demo.com', 'patient');
  const u3 = await mk('Mona Adel', 'patient3@demo.com', 'patient');

  const p1 = await Patient.create({
    user: u1.id,
    dateOfBirth: '1995-04-12',
    gender: 'female',
    bloodType: 'A+',
    doctors: [d1.id],
  });
  const p2 = await Patient.create({
    user: u2.id,
    dateOfBirth: '1988-09-30',
    gender: 'male',
    bloodType: 'O+',
    doctors: [d1.id],
  });
  const p3 = await Patient.create({
    user: u3.id,
    dateOfBirth: '2001-01-20',
    gender: 'female',
    bloodType: 'B-',
    doctors: [d2.id],
  });

  const labs = [
    [p1, d1, 'Hemoglobin', 9.8, 'g/dL', 12, 16],       // low
    [p1, d1, 'Glucose', 92, 'mg/dL', 70, 100],         // normal
    [p1, d1, 'LDL Cholesterol', 165, 'mg/dL', 0, 130], // high
    [p2, d1, 'Hemoglobin', 14.5, 'g/dL', 13, 17],      // normal
    [p2, d1, 'Creatinine', 1.8, 'mg/dL', 0.7, 1.3],    // high
    [p3, d2, 'TSH', 0.2, 'mIU/L', 0.4, 4.0],           // low
  ];

  for (const [p, d, testName, value, unit, referenceMin, referenceMax] of labs) {
    await LabResult.create({
      patient: p.id,
      orderedBy: d.id,
      testName,
      value,
      unit,
      referenceMin,
      referenceMax,
      status: calcLabStatus(value, referenceMin, referenceMax),
      date: new Date(),
    });
  }

  await Medication.create({
    patient: p1.id,
    doctor: d1.id,
    name: 'Ferrous sulfate',
    dose: '325mg',
    frequency: 'once daily',
  });
  await Medication.create({
    patient: p2.id,
    doctor: d1.id,
    name: 'Metformin',
    dose: '500mg',
    frequency: 'twice daily',
  });
  await Medication.create({
    patient: p3.id,
    doctor: d2.id,
    name: 'Levothyroxine',
    dose: '50mcg',
    frequency: 'once daily',
  });

  await Appointment.create({
    patient: p1.id,
    doctor: d1.id,
    date: new Date(Date.now() + 7 * 864e5),
    reason: 'Follow-up',
  });

  await Note.create({
    patient: p1.id,
    doctor: d1.id,
    text: 'Iron deficiency suspected. Recheck in 4 weeks.',
  });

  return { admin, doctors: [d1, d2], patients: [p1, p2, p3] };
}

if (require.main === module) {
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    console.error('Refusing to seed production without --force');
    process.exit(1);
  }

  (async () => {
    try {
      await connectDB();
      await seedData();
      console.log(`Seeded successfully. Demo password: ${DEFAULT_PASSWORD}`);
    } finally {
      await disconnectDB();
    }
  })().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { seedData };
