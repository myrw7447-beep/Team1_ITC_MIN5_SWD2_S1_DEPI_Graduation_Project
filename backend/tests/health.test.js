const request = require('supertest');
const app = require('../app');
const errorHandler = require('../middleware/errorMiddleware');
const AppError = require('../utils/AppError');

describe('Walking Skeleton — Health & jSend Error Handling', () => {
  test('GET /api/v1/health returns { status: "success", data: { ok: true } }', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'success', data: { ok: true } });
  });

  test('Unknown route returns 404 in jSend fail format', async () => {
    const res = await request(app).get('/api/v1/nonexistent-route');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      status: 'fail',
      data: { message: 'Cannot find /api/v1/nonexistent-route' },
    });
  });

  test('errorMiddleware formats CastError, duplicate key, JWT errors, and 500 errors in jSend', () => {
    const makeRes = () => {
      const r = {};
      r.status = jest.fn().mockReturnValue(r);
      r.json = jest.fn().mockReturnValue(r);
      return r;
    };

    const res1 = makeRes();
    errorHandler({ name: 'CastError' }, {}, res1, () => {});
    expect(res1.status).toHaveBeenCalledWith(400);
    expect(res1.json).toHaveBeenCalledWith({ status: 'fail', data: { message: 'Invalid id' } });

    const res2 = makeRes();
    errorHandler({ code: 11000 }, {}, res2, () => {});
    expect(res2.status).toHaveBeenCalledWith(400);
    expect(res2.json).toHaveBeenCalledWith({
      status: 'fail',
      data: { message: 'Duplicate value' },
    });

    const res3 = makeRes();
    errorHandler({ name: 'JsonWebTokenError' }, {}, res3, () => {});
    expect(res3.status).toHaveBeenCalledWith(401);
    expect(res3.json).toHaveBeenCalledWith({
      status: 'fail',
      data: { message: 'Invalid or expired token' },
    });

    const res4 = makeRes();
    errorHandler(new AppError('Forbidden test', 403), {}, res4, () => {});
    expect(res4.status).toHaveBeenCalledWith(403);
    expect(res4.json).toHaveBeenCalledWith({
      status: 'fail',
      data: { message: 'Forbidden test' },
    });

    const res5 = makeRes();
    errorHandler(new Error('Sensitive DB stack details'), {}, res5, () => {});
    expect(res5.status).toHaveBeenCalledWith(500);
    expect(res5.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Something went wrong',
    });
  });
});
