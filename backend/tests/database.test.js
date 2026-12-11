const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB, disconnectDB } = require('../config/database');
const {
  User,
  Patient,
  Note,
  LabResult,
  Medication,
  Appointment,
  AuditLog,
} = require('../models');
const calcLabStatus = require('../utils/calcLabStatus');

let mongo;

jest.setTimeout(60000);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri());
  await Promise.all([
    User.syncIndexes(),
    Patient.syncIndexes(),
    Note.syncIndexes(),
    LabResult.syncIndexes(),
    Medication.syncIndexes(),
    Appointment.syncIndexes(),
    AuditLog.syncIndexes(),
  ]);
}, 120000);

afterAll(async () => {
  await disconnectDB();
  if (mongo) await mongo.stop();
}, 30000);

beforeEach(async () => {
  await Promise.all(
    [User, Patient, Note, LabResult, Medication, Appointment, AuditLog].map((M) =>
      M.deleteMany({})
    )
  );
});

describe('Database & ERD schema verification', () => {
  test('User hashes password, normalizes email, and toJSON hides password & maps _id -> id', async () => {
    const user = await User.create({
      name: '  Sara Ali  ',
      email: 'SARA@Demo.com ',
      password: 'Password123',
      role: 'patient',
    });

    const json = user.toJSON();
    expect(json.id).toBe(user._id.toString());
    expect(json._id).toBeUndefined();
    expect(json.__v).toBeUndefined();
    expect(json.password).toBeUndefined();
    expect(json.email).toBe('sara@demo.com');
    expect(json.name).toBe('Sara Ali');
    expect(json.isActive).toBe(true);

    const withPass = await User.findById(user.id).select('+password');
    expect(withPass.password).not.toBe('Password123');
    expect(await withPass.correctPassword('Password123', withPass.password)).toBe(true);
    expect(await withPass.correctPassword('WrongPass', withPass.password)).toBe(false);
  });

  test('Enforces unique email on User and unique user on Patient', async () => {
    const u = await User.create({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Password123',
    });

    await expect(
      User.create({
        name: 'Another Sara',
        email: 'sara@demo.com',
        password: 'Password123',
      })
    ).rejects.toThrow();

    await Patient.create({ user: u.id, gender: 'female', bloodType: 'A+' });
    await expect(Patient.create({ user: u.id, gender: 'female' })).rejects.toThrow();
  });

  test('Creates linked Patient, LabResult, Medication, Appointment, Note, and AuditLog records', async () => {
    const doctor = await User.create({
      name: 'Dr. Omar Hassan',
      email: 'omar@demo.com',
      password: 'Password123',
      role: 'doctor',
    });
    const patientUser = await User.create({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Password123',
      role: 'patient',
    });
    const patient = await Patient.create({
      user: patientUser.id,
      dateOfBirth: new Date('1995-04-12'),
      gender: 'female',
      bloodType: 'A+',
      doctors: [doctor.id],
    });

    const lab = await LabResult.create({
      patient: patient.id,
      orderedBy: doctor.id,
      testName: 'Hemoglobin',
      value: 9.8,
      unit: 'g/dL',
      referenceMin: 12,
      referenceMax: 16,
      status: calcLabStatus(9.8, 12, 16),
    });

    const med = await Medication.create({
      patient: patient.id,
      doctor: doctor.id,
      name: 'Ferrous sulfate',
      dose: '325mg',
      frequency: 'once daily',
    });

    const appt = await Appointment.create({
      patient: patient.id,
      doctor: doctor.id,
      date: new Date('2026-12-20T10:00:00.000Z'),
      reason: 'Follow-up',
    });

    const note = await Note.create({
      patient: patient.id,
      doctor: doctor.id,
      text: 'Iron deficiency suspected.',
    });

    const audit = await AuditLog.create({
      user: doctor.id,
      action: 'CREATE',
      resource: 'LabResult',
      resourceId: lab.id,
      patient: patient.id,
      ip: '127.0.0.1',
    });

    expect(lab.status).toBe('low');
    expect(med.isActive).toBe(true);
    expect(appt.status).toBe('scheduled');
    expect(note.text).toBe('Iron deficiency suspected.');
    expect(audit.action).toBe('CREATE');

    const populatedPatient = await Patient.findById(patient.id)
      .populate('user', 'name email role')
      .populate('doctors', 'name email');
    const pj = populatedPatient.toJSON();
    expect(pj.user.id).toBe(patientUser.id);
    expect(pj.doctors[0].id).toBe(doctor.id);
  });

  test('Rejects invalid enums for role, gender, lab status, appointment status, and audit action', async () => {
    const u = await User.create({
      name: 'Doc',
      email: 'doc@demo.com',
      password: 'Password123',
      role: 'doctor',
    });
    const pUser = await User.create({
      name: 'Pat',
      email: 'pat@demo.com',
      password: 'Password123',
      role: 'patient',
    });

    await expect(
      User.create({ name: 'Bad', email: 'bad@demo.com', password: 'Password123', role: 'superadmin' })
    ).rejects.toThrow();

    await expect(
      Patient.create({ user: pUser.id, gender: 'invalid_gender' })
    ).rejects.toThrow();

    const p = await Patient.create({ user: pUser.id, gender: 'male' });

    await expect(
      LabResult.create({
        patient: p.id,
        orderedBy: u.id,
        testName: 'Glucose',
        value: 95,
        unit: 'mg/dL',
        referenceMin: 70,
        referenceMax: 100,
        status: 'critical',
      })
    ).rejects.toThrow();

    await expect(
      Appointment.create({
        patient: p.id,
        doctor: u.id,
        date: new Date(),
        reason: 'Checkup',
        status: 'pending',
      })
    ).rejects.toThrow();

    await expect(
      AuditLog.create({
        user: u.id,
        action: 'EXPORT',
        patient: p.id,
      })
    ).rejects.toThrow();
  });

  test('Verifies expected compound and field indexes exist', async () => {
    const labIndexes = await LabResult.collection.indexes();
    const auditIndexes = await AuditLog.collection.indexes();
    const patientIndexes = await Patient.collection.indexes();

    expect(labIndexes.some((i) => i.key.patient === 1 && i.key.date === -1)).toBe(true);
    expect(auditIndexes.some((i) => i.key.patient === 1 && i.key.createdAt === -1)).toBe(true);
    expect(patientIndexes.some((i) => i.key.user === 1 && i.unique === true)).toBe(true);
    expect(patientIndexes.some((i) => i.key.doctors === 1)).toBe(true);
  });
});
