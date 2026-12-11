const request = require('supertest');
const { app, connect, disconnect, login } = require('./helpers');
const { User, Patient } = require('../models');
const { restrictTo } = require('../middleware/roleMiddleware');

jest.setTimeout(60000);

beforeAll(async () => {
  await connect();
  await Promise.all([User.syncIndexes(), Patient.syncIndexes()]);
}, 120000);

afterAll(async () => {
  await disconnect();
}, 30000);

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Patient.deleteMany({})]);
});

describe('Auth & Roles API (/api/v1/auth)', () => {
  test('POST /register creates patient, ignores injected role, creates Patient profile, and hides password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Passw0rd!',
      role: 'admin',
      dateOfBirth: '1995-04-12',
      gender: 'female',
      bloodType: 'A+',
    });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('patient');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.id).toBeTruthy();

    const patient = await Patient.findOne({ user: res.body.data.user.id });
    expect(patient).not.toBeNull();
    expect(patient.gender).toBe('female');
    expect(patient.bloodType).toBe('A+');
  });

  test('POST /register returns 400 on invalid input or duplicate email', async () => {
    const invalid = await request(app).post('/api/v1/auth/register').send({
      name: 'S',
      email: 'not-an-email',
      password: '123',
    });
    expect(invalid.status).toBe(400);
    expect(invalid.body.status).toBe('fail');

    await request(app).post('/api/v1/auth/register').send({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Passw0rd!',
    });

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara Duplicate',
      email: 'sara@demo.com',
      password: 'Passw0rd!',
    });
    expect(dup.status).toBe(400);
    expect(dup.body.status).toBe('fail');
  });

  test('POST /login succeeds for active user, returns generic 401 on wrong password, and blocks inactive user', async () => {
    await User.create({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Passw0rd!',
      role: 'patient',
    });

    const ok = await request(app).post('/api/v1/auth/login').send({
      email: 'sara@demo.com',
      password: 'Passw0rd!',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.data.token).toBeTruthy();
    expect(ok.body.data.user.password).toBeUndefined();

    const wrongPass = await request(app).post('/api/v1/auth/login').send({
      email: 'sara@demo.com',
      password: 'WrongPassword',
    });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body.data.message).toBe('Email or password is incorrect');

    await User.findOneAndUpdate({ email: 'sara@demo.com' }, { isActive: false });
    const inactive = await request(app).post('/api/v1/auth/login').send({
      email: 'sara@demo.com',
      password: 'Passw0rd!',
    });
    expect(inactive.status).toBe(401);
    expect(inactive.body.data.message).toBe('Email or password is incorrect');
  });

  test('GET /me requires valid token (401 without or invalid) and returns current user', async () => {
    const noToken = await request(app).get('/api/v1/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);

    await User.create({
      name: 'Dr. Omar',
      email: 'omar@demo.com',
      password: 'Passw0rd!',
      role: 'doctor',
    });
    const token = await login('omar@demo.com');

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('omar@demo.com');
    expect(meRes.body.data.user.role).toBe('doctor');
  });

  test('PATCH /update-password updates password, issues new token, and invalidates old token', async () => {
    await User.create({
      name: 'Sara Ali',
      email: 'sara@demo.com',
      password: 'Passw0rd!',
      role: 'patient',
    });
    const oldToken = await login('sara@demo.com');

    const badCurrent = await request(app)
      .patch('/api/v1/auth/update-password')
      .set('Authorization', `Bearer ${oldToken}`)
      .send({ currentPassword: 'Wrong!', newPassword: 'NewPassw0rd!' });
    expect(badCurrent.status).toBe(401);

    // Wait >2s so decoded.iat of oldToken is strictly less than passwordChangedAt (which subtracts 1s)
    await new Promise((r) => setTimeout(r, 2100));

    const updated = await request(app)
      .patch('/api/v1/auth/update-password')
      .set('Authorization', `Bearer ${oldToken}`)
      .send({ currentPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.token).toBeTruthy();

    const oldTokenUse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(oldTokenUse.status).toBe(401);

    const newTokenUse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${updated.body.data.token}`);
    expect(newTokenUse.status).toBe(200);
  });

  test('restrictTo allows authorized roles and returns 403 for forbidden roles', () => {
    const guard = restrictTo('doctor', 'admin');
    const nextOk = jest.fn();
    guard({ user: { role: 'doctor' } }, {}, nextOk);
    expect(nextOk).toHaveBeenCalledWith();

    const nextForbidden = jest.fn();
    guard({ user: { role: 'patient' } }, {}, nextForbidden);
    expect(nextForbidden.mock.calls[0][0].statusCode).toBe(403);
    expect(nextForbidden.mock.calls[0][0].message).toBe('You do not have permission');
  });
});
