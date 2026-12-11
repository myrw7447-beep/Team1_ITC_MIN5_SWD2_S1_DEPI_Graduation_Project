const mongoose = require('mongoose');
const request = require('supertest');
const { app, connect, disconnect, login } = require('./helpers');
const {
  User,
  Patient,
  LabResult,
  Medication,
  Appointment,
  Note,
  AuditLog,
} = require('../models');
const { seedData } = require('../seed/seed');

jest.setTimeout(60000);

beforeAll(async () => {
  await connect();
  await Promise.all([
    User.syncIndexes(),
    Patient.syncIndexes(),
    LabResult.syncIndexes(),
    Medication.syncIndexes(),
    Appointment.syncIndexes(),
    Note.syncIndexes(),
    AuditLog.syncIndexes(),
  ]);
}, 120000);

afterAll(async () => {
  await disconnect();
}, 30000);

describe('Tasks 08, 09, and 10 — Patient/Doctor Portal, Admin & Seed', () => {
  let seeded;
  let adminToken;
  let d1Token;
  let d2Token;
  let p1Token;

  beforeEach(async () => {
    seeded = await seedData('Passw0rd!');
    [adminToken, d1Token, d2Token, p1Token] = await Promise.all([
      login('admin@demo.com'),
      login('doctor1@demo.com'),
      login('doctor2@demo.com'),
      login('patient1@demo.com'),
    ]);
  });

  test('Task 10: seedData is idempotent and enforces doctor1 -> patient3 403 scenario', async () => {
    await seedData('Passw0rd!');

    expect(await User.countDocuments({})).toBe(6);
    expect(await Patient.countDocuments({})).toBe(3);
    expect(await LabResult.countDocuments({})).toBe(6);
    expect(await Medication.countDocuments({})).toBe(3);
    expect(await Appointment.countDocuments({})).toBe(1);
    expect(await Note.countDocuments({})).toBe(1);

    const freshD1Token = await login('doctor1@demo.com');
    const p3 = await Patient.findOne({ bloodType: 'B-' });

    const forbidden = await request(app)
      .get(`/api/v1/patients/${p3.id}`)
      .set('Authorization', `Bearer ${freshD1Token}`);
    expect(forbidden.status).toBe(403);
  });

  test('Task 08 (Patient): /me/* endpoints return own records, support filters, and block doctor/admin', async () => {
    const profileRes = await request(app)
      .get('/api/v1/me/profile')
      .set('Authorization', `Bearer ${p1Token}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.patient.id).toBe(seeded.patients[0].id);
    expect(profileRes.body.data.patient.user.email).toBe('patient1@demo.com');
    expect(profileRes.body.data.patient.doctors[0].email).toBe('doctor1@demo.com');

    const labsRes = await request(app)
      .get('/api/v1/me/lab-results?status=low')
      .set('Authorization', `Bearer ${p1Token}`);
    expect(labsRes.status).toBe(200);
    expect(labsRes.body.results).toBe(1);
    expect(labsRes.body.data.labResults[0].testName).toBe('Hemoglobin');

    const medsRes = await request(app)
      .get('/api/v1/me/medications')
      .set('Authorization', `Bearer ${p1Token}`);
    expect(medsRes.status).toBe(200);
    expect(medsRes.body.results).toBe(1);
    expect(medsRes.body.data.medications[0].name).toBe('Ferrous sulfate');

    const apptsRes = await request(app)
      .get('/api/v1/me/appointments')
      .set('Authorization', `Bearer ${p1Token}`);
    expect(apptsRes.status).toBe(200);
    expect(apptsRes.body.results).toBe(1);

    const docOnMe = await request(app)
      .get('/api/v1/me/profile')
      .set('Authorization', `Bearer ${d1Token}`);
    expect(docOnMe.status).toBe(403);

    const adminOnMe = await request(app)
      .get('/api/v1/me/lab-results')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminOnMe.status).toBe(403);

    await new Promise((r) => setTimeout(r, 60));
    const logs = await AuditLog.find({ patient: seeded.patients[0].id });
    expect(logs.length).toBeGreaterThanOrEqual(4);
  });

  test('Task 08 (Doctor): /doctor/patients searches linked patients and /patients/:id enforces access', async () => {
    const allMine = await request(app)
      .get('/api/v1/doctor/patients')
      .set('Authorization', `Bearer ${d1Token}`);
    expect(allMine.status).toBe(200);
    expect(allMine.body.results).toBe(2);

    const searchMine = await request(app)
      .get('/api/v1/doctor/patients?search=Sara')
      .set('Authorization', `Bearer ${d1Token}`);
    expect(searchMine.status).toBe(200);
    expect(searchMine.body.results).toBe(1);
    expect(searchMine.body.data.patients[0].user.name).toBe('Sara Ali');

    // Regex injection attempt is safely escaped
    const regexSearch = await request(app)
      .get('/api/v1/doctor/patients?search=.*')
      .set('Authorization', `Bearer ${d1Token}`);
    expect(regexSearch.status).toBe(200);
    expect(regexSearch.body.results).toBe(0);

    const getOwnPatient = await request(app)
      .get(`/api/v1/patients/${seeded.patients[0].id}`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(getOwnPatient.status).toBe(200);
    expect(getOwnPatient.body.data.patient.user.email).toBe('patient1@demo.com');

    const getOtherPatient = await request(app)
      .get(`/api/v1/patients/${seeded.patients[2].id}`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(getOtherPatient.status).toBe(403);
  });

  test('Task 09 (Admin): manages users, links doctors, queries audit logs, and cannot access medical data', async () => {
    // Non-admins blocked from /admin/*
    expect(
      (await request(app).get('/api/v1/admin/users').set('Authorization', `Bearer ${d1Token}`)).status
    ).toBe(403);
    expect(
      (await request(app).get('/api/v1/admin/users').set('Authorization', `Bearer ${p1Token}`)).status
    ).toBe(403);

    // Admin blocked from medical content
    expect(
      (
        await request(app)
          .get(`/api/v1/patients/${seeded.patients[0].id}/lab-results`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status
    ).toBe(403);

    // Admin creates a new doctor
    const createDoc = await request(app)
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Dr. Khaled',
        email: 'khaled@demo.com',
        password: 'Password123',
        role: 'doctor',
      });
    expect(createDoc.status).toBe(201);
    const newDocId = createDoc.body.data.user.id;

    // Filter users by role
    const doctorsList = await request(app)
      .get('/api/v1/admin/users?role=doctor')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(doctorsList.status).toBe(200);
    expect(doctorsList.body.results).toBe(3);

    // Admin cannot modify self
    const selfModify = await request(app)
      .patch(`/api/v1/admin/users/${seeded.admin.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(selfModify.status).toBe(400);

    // Link patient3 to doctor1 + new doctor
    const p3Id = seeded.patients[2].id;
    const linkRes = await request(app)
      .patch(`/api/v1/admin/patients/${p3Id}/doctors`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ doctors: [seeded.doctors[0].id, newDocId] });
    expect(linkRes.status).toBe(200);
    expect(linkRes.body.data.patient.doctors).toHaveLength(2);

    // Now doctor1 can access patient3
    const d1AccessP3 = await request(app)
      .get(`/api/v1/patients/${p3Id}`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(d1AccessP3.status).toBe(200);

    // Deactivate doctor2 -> login fails and linking inactive doctor fails
    const deactivate = await request(app)
      .patch(`/api/v1/admin/users/${seeded.doctors[1].id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(deactivate.status).toBe(200);
    expect(deactivate.body.data.user.isActive).toBe(false);

    const d2Login = await request(app).post('/api/v1/auth/login').send({
      email: 'doctor2@demo.com',
      password: 'Passw0rd!',
    });
    expect(d2Login.status).toBe(401);

    const linkInactive = await request(app)
      .patch(`/api/v1/admin/patients/${p3Id}/doctors`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ doctors: [seeded.doctors[1].id] });
    expect(linkInactive.status).toBe(400);

    const linkMissingPatient = await request(app)
      .patch(`/api/v1/admin/patients/${new mongoose.Types.ObjectId().toString()}/doctors`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ doctors: [seeded.doctors[0].id] });
    expect(linkMissingPatient.status).toBe(404);

    // Wait for async AuditLog write from d1AccessP3 and query audit logs with filters
    await new Promise((r) => setTimeout(r, 60));
    const auditRes = await request(app)
      .get(`/api/v1/admin/audit-logs?user=${seeded.doctors[0].id}&patient=${p3Id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.results).toBe(1);
    expect(auditRes.body.data.auditLogs[0].action).toBe('READ');
    expect(auditRes.body.data.auditLogs[0].user.name).toBe('Dr. Omar Hassan');
  });
});
