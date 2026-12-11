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

describe('Tasks 11, 12, and 13 — FHIR, Access Isolation & Swagger', () => {
  let seeded;
  let adminToken;
  let d1Token;
  let d2Token;
  let p1Token;
  let p2Token;

  beforeEach(async () => {
    seeded = await seedData('Passw0rd!');
    [adminToken, d1Token, d2Token, p1Token, p2Token] = await Promise.all([
      login('admin@demo.com'),
      login('doctor1@demo.com'),
      login('doctor2@demo.com'),
      login('patient1@demo.com'),
      login('patient2@demo.com'),
    ]);
  });

  test('Task 12: patient and linked doctor read raw FHIR Patient, Observation, and MedicationRequest with audit logs', async () => {
    const p1 = seeded.patients[0];

    const fhirPatientRes = await request(app)
      .get(`/api/v1/fhir/Patient/${p1.id}`)
      .set('Authorization', `Bearer ${p1Token}`);
    expect(fhirPatientRes.status).toBe(200);
    expect(fhirPatientRes.headers['content-type']).toMatch(/application\/fhir\+json/);
    expect(fhirPatientRes.body.resourceType).toBe('Patient');
    expect(fhirPatientRes.body.id).toBe(p1.id);
    expect(fhirPatientRes.body.name[0].text).toBe('Sara Ali');
    expect(fhirPatientRes.body.gender).toBe('female');
    expect(fhirPatientRes.body.birthDate).toBe('1995-04-12');
    expect(fhirPatientRes.body.data).toBeUndefined();

    const obsRes = await request(app)
      .get(`/api/v1/fhir/Observation?patient=${p1.id}`)
      .set('Authorization', `Bearer ${d1Token}`);
    expect(obsRes.status).toBe(200);
    expect(obsRes.headers['content-type']).toMatch(/application\/fhir\+json/);
    expect(obsRes.body.resourceType).toBe('Bundle');
    expect(obsRes.body.type).toBe('searchset');
    expect(obsRes.body.total).toBe(3);
    expect(obsRes.body.entry).toHaveLength(3);

    const codes = obsRes.body.entry.map((e) => e.resource.interpretation[0].coding[0].code);
    expect(codes.sort()).toEqual(['H', 'L', 'N']);

    // Mark medication inactive to verify stopped mapping
    await Medication.updateOne({ patient: p1.id }, { isActive: false });
    const medRes = await request(app)
      .get(`/api/v1/fhir/MedicationRequest?patient=${p1.id}`)
      .set('Authorization', `Bearer ${p1Token}`);
    expect(medRes.status).toBe(200);
    expect(medRes.body.resourceType).toBe('Bundle');
    expect(medRes.body.total).toBe(1);
    expect(medRes.body.entry[0].resource.resourceType).toBe('MedicationRequest');
    expect(medRes.body.entry[0].resource.status).toBe('stopped');

    await new Promise((r) => setTimeout(r, 60));
    const auditResources = (await AuditLog.find({ patient: p1.id })).map((l) => l.resource);
    expect(auditResources).toEqual(
      expect.arrayContaining(['FHIR Patient', 'FHIR Observation', 'FHIR MedicationRequest'])
    );
  });

  test('Tasks 11 & 12: blocks cross-patient access, unlinked doctor, admin on FHIR & /patients/:id, and missing ?patient=', async () => {
    const p1Id = seeded.patients[0].id;

    // Patient 2 trying Patient 1 REST & FHIR endpoints -> 403
    expect(
      (
        await request(app)
          .get(`/api/v1/patients/${p1Id}`)
          .set('Authorization', `Bearer ${p2Token}`)
      ).status
    ).toBe(403);

    const p2Fhir = await request(app)
      .get(`/api/v1/fhir/Patient/${p1Id}`)
      .set('Authorization', `Bearer ${p2Token}`);
    expect(p2Fhir.status).toBe(403);
    expect(p2Fhir.body.status).toBe('fail');

    // Unlinked doctor2 trying Patient 1 FHIR Observation -> 403
    const d2Fhir = await request(app)
      .get(`/api/v1/fhir/Observation?patient=${p1Id}`)
      .set('Authorization', `Bearer ${d2Token}`);
    expect(d2Fhir.status).toBe(403);
    expect(d2Fhir.body.status).toBe('fail');

    // Admin trying FHIR -> 403
    const adminFhir = await request(app)
      .get(`/api/v1/fhir/MedicationRequest?patient=${p1Id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminFhir.status).toBe(403);

    // Missing ?patient= -> 400 jSend fail
    const missingQuery = await request(app)
      .get('/api/v1/fhir/Observation')
      .set('Authorization', `Bearer ${p1Token}`);
    expect(missingQuery.status).toBe(400);
    expect(missingQuery.body.status).toBe('fail');
  });

  test('Task 13: /api-docs serves Swagger UI HTML', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Swagger UI');
  });
});
