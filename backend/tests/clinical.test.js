const mongoose = require('mongoose');
const request = require('supertest');
const { app, connect, disconnect, login } = require('./helpers');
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

jest.setTimeout(60000);

let doctor1;
let doctor2;
let patient1User;
let patient2User;
let adminUser;
let patient1;
let patient2;
let d1Token;
let d2Token;
let p1Token;
let adminToken;

beforeAll(async () => {
  await connect();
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
  await disconnect();
}, 30000);

beforeEach(async () => {
  await Promise.all(
    [User, Patient, Note, LabResult, Medication, Appointment, AuditLog].map((M) =>
      M.deleteMany({})
    )
  );

  doctor1 = await User.create({
    name: 'Dr. Omar Hassan',
    email: 'doctor1@test.com',
    password: 'Passw0rd!',
    role: 'doctor',
  });
  doctor2 = await User.create({
    name: 'Dr. Salma Nabil',
    email: 'doctor2@test.com',
    password: 'Passw0rd!',
    role: 'doctor',
  });
  patient1User = await User.create({
    name: 'Sara Ali',
    email: 'patient1@test.com',
    password: 'Passw0rd!',
    role: 'patient',
  });
  patient2User = await User.create({
    name: 'Ahmed Mostafa',
    email: 'patient2@test.com',
    password: 'Passw0rd!',
    role: 'patient',
  });
  adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Passw0rd!',
    role: 'admin',
  });

  patient1 = await Patient.create({
    user: patient1User.id,
    gender: 'female',
    bloodType: 'A+',
    doctors: [doctor1.id],
  });
  patient2 = await Patient.create({
    user: patient2User.id,
    gender: 'male',
    bloodType: 'O+',
    doctors: [doctor2.id],
  });

  [d1Token, d2Token, p1Token, adminToken] = await Promise.all([
    login('doctor1@test.com'),
    login('doctor2@test.com'),
    login('patient1@test.com'),
    login('admin@test.com'),
  ]);
});

describe('Task 06 helper — calcLabStatus', () => {
  test('computes low, normal (including boundaries), and high', () => {
    expect(calcLabStatus(11.9, 12, 16)).toBe('low');
    expect(calcLabStatus(12, 12, 16)).toBe('normal');
    expect(calcLabStatus(14, 12, 16)).toBe('normal');
    expect(calcLabStatus(16, 12, 16)).toBe('normal');
    expect(calcLabStatus(16.1, 12, 16)).toBe('high');
  });
});

describe('Tasks 04 & 05 — Access Control, AuditLog & Notes', () => {
  test('linked doctor creates and lists notes, and AuditLog records CREATE and READ', async () => {
    const createRes = await request(app)
      .post(`/api/v1/patients/${patient1.id}/notes`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ text: 'Patient reports improvement.', doctor: doctor2.id });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.note.doctor).toBe(doctor1.id);
    expect(createRes.body.data.note.patient).toBe(patient1.id);

    const listRes = await request(app)
      .get(`/api/v1/patients/${patient1.id}/notes`)
      .set('Authorization', `Bearer ${d1Token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.results).toBe(1);
    expect(listRes.body.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    await new Promise((r) => setTimeout(r, 60));
    const logs = await AuditLog.find({ patient: patient1.id }).sort('createdAt');
    expect(logs).toHaveLength(2);
    expect(logs[0].action).toBe('CREATE');
    expect(logs[0].resource).toBe('Note');
    expect(logs[0].resourceId).toBe(createRes.body.data.note.id);
    expect(logs[1].action).toBe('READ');
    expect(logs[1].resource).toBe('Note');
  });

  test('blocks unlinked doctor (403), patient (403), admin (403), and unauthenticated (401)', async () => {
    const unauth = await request(app).get(`/api/v1/patients/${patient1.id}/notes`);
    expect(unauth.status).toBe(401);

    const unlinkedDoc = await request(app)
      .get(`/api/v1/patients/${patient1.id}/notes`)
      .set('Authorization', `Bearer ${d2Token}`);
    expect(unlinkedDoc.status).toBe(403);

    const pat = await request(app)
      .get(`/api/v1/patients/${patient1.id}/notes`)
      .set('Authorization', `Bearer ${p1Token}`);
    expect(pat.status).toBe(403);

    const admin = await request(app)
      .get(`/api/v1/patients/${patient1.id}/notes`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(admin.status).toBe(403);

    await new Promise((r) => setTimeout(r, 60));
    expect(await AuditLog.countDocuments({})).toBe(0);
  });

  test('returns 400 for invalid id and 404 for nonexistent patient', async () => {
    const badId = await request(app)
      .get('/api/v1/patients/invalid-id/notes')
      .set('Authorization', `Bearer ${d1Token}`);
    expect(badId.status).toBe(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFound = await request(app)
      .get(`/api/v1/patients/${missingId}/notes`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(notFound.status).toBe(404);
  });
});

describe('Task 06 — LabResults', () => {
  test('computes status server-side (ignoring injected status), filters by status, and blocks patient POST', async () => {
    const lowRes = await request(app)
      .post(`/api/v1/patients/${patient1.id}/lab-results`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({
        testName: 'Hemoglobin',
        value: 9.8,
        unit: 'g/dL',
        referenceMin: 12,
        referenceMax: 16,
        status: 'normal',
      });
    expect(lowRes.status).toBe(201);
    expect(lowRes.body.data.labResult.status).toBe('low');
    expect(lowRes.body.data.labResult.orderedBy).toBe(doctor1.id);

    const highRes = await request(app)
      .post(`/api/v1/patients/${patient1.id}/lab-results`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({
        testName: 'Glucose',
        value: 140,
        unit: 'mg/dL',
        referenceMin: 70,
        referenceMax: 100,
      });
    expect(highRes.status).toBe(201);
    expect(highRes.body.data.labResult.status).toBe('high');

    const badBounds = await request(app)
      .post(`/api/v1/patients/${patient1.id}/lab-results`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({
        testName: 'Bad',
        value: 10,
        unit: 'mg/dL',
        referenceMin: 20,
        referenceMax: 10,
      });
    expect(badBounds.status).toBe(400);

    const filtered = await request(app)
      .get(`/api/v1/patients/${patient1.id}/lab-results?status=high`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.results).toBe(1);
    expect(filtered.body.data.labResults[0].testName).toBe('Glucose');

    const badStatusQuery = await request(app)
      .get(`/api/v1/patients/${patient1.id}/lab-results?status=critical`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(badStatusQuery.status).toBe(400);

    const patientPost = await request(app)
      .post(`/api/v1/patients/${patient1.id}/lab-results`)
      .set('Authorization', `Bearer ${p1Token}`)
      .send({
        testName: 'Glucose',
        value: 90,
        unit: 'mg/dL',
        referenceMin: 70,
        referenceMax: 100,
      });
    expect(patientPost.status).toBe(403);
  });
});

describe('Task 07 — Medications & Appointments', () => {
  test('linked doctor prescribes, lists, updates/stops medication; unlinked doctor gets 403', async () => {
    const createRes = await request(app)
      .post(`/api/v1/patients/${patient1.id}/medications`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({
        name: 'Metformin',
        dose: '500mg',
        frequency: 'twice daily',
        startDate: '2026-11-20',
        endDate: null,
      });
    expect(createRes.status).toBe(201);
    const medId = createRes.body.data.medication.id;
    expect(createRes.body.data.medication.isActive).toBe(true);

    // Another linked doctor on same patient can update it
    patient1.doctors.push(doctor2.id);
    await patient1.save();

    const updateBySecondLinked = await request(app)
      .patch(`/api/v1/medications/${medId}`)
      .set('Authorization', `Bearer ${d2Token}`)
      .send({ dose: '850mg', isActive: false });
    expect(updateBySecondLinked.status).toBe(200);
    expect(updateBySecondLinked.body.data.medication.dose).toBe('850mg');
    expect(updateBySecondLinked.body.data.medication.isActive).toBe(false);

    // Filter active medications
    const activeOnly = await request(app)
      .get(`/api/v1/patients/${patient1.id}/medications?isActive=true`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(activeOnly.status).toBe(200);
    expect(activeOnly.body.results).toBe(0);

    // Unlink doctor2 -> PATCH must now return 403 (IDOR guard)
    patient1.doctors = [doctor1.id];
    await patient1.save();

    const forbiddenPatch = await request(app)
      .patch(`/api/v1/medications/${medId}`)
      .set('Authorization', `Bearer ${d2Token}`)
      .send({ dose: '1000mg' });
    expect(forbiddenPatch.status).toBe(403);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFound = await request(app)
      .patch(`/api/v1/medications/${missingId}`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ dose: '100mg' });
    expect(notFound.status).toBe(404);

    const invalidId = await request(app)
      .patch('/api/v1/medications/not-a-valid-id')
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ dose: '100mg' });
    expect(invalidId.status).toBe(400);
  });

  test('linked doctor books and cancels appointment; unlinked doctor gets 403', async () => {
    const createRes = await request(app)
      .post(`/api/v1/patients/${patient1.id}/appointments`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ date: '2026-12-20T10:00:00.000Z', reason: 'Follow-up' });
    expect(createRes.status).toBe(201);
    const apptId = createRes.body.data.appointment.id;
    expect(createRes.body.data.appointment.status).toBe('scheduled');

    const forbiddenCancel = await request(app)
      .patch(`/api/v1/appointments/${apptId}`)
      .set('Authorization', `Bearer ${d2Token}`)
      .send({ status: 'cancelled' });
    expect(forbiddenCancel.status).toBe(403);

    const cancelRes = await request(app)
      .patch(`/api/v1/appointments/${apptId}`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ status: 'cancelled' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.appointment.status).toBe('cancelled');

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFound = await request(app)
      .patch(`/api/v1/appointments/${missingId}`)
      .set('Authorization', `Bearer ${d1Token}`)
      .send({ status: 'completed' });
    expect(notFound.status).toBe(404);
  });
});
