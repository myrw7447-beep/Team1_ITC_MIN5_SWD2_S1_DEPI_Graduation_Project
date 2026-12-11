const request = require('supertest');
const { app, connect, disconnect, login } = require('./helpers');
const { User, Patient } = require('../models');

jest.mock('../services/geminiService', () => {
  class GeminiServiceError extends Error {
    constructor(code, diagnostics) {
      super(code);
      this.name = 'GeminiServiceError';
      this.code = code;
      this.diagnostics = diagnostics;
    }
  }

  return {
    generateAssistantReply: jest.fn(),
    GeminiServiceError,
  };
});

const { generateAssistantReply, GeminiServiceError } = require('../services/geminiService');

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
  generateAssistantReply.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function createToken() {
  await User.create({
    name: 'Sara Ali',
    email: 'assistant@test.com',
    password: 'Passw0rd!',
    role: 'patient',
  });
  return login('assistant@test.com');
}

describe('POST /api/v1/assistant/chat', () => {
  test('requires authentication and validates bounded input', async () => {
    const unauthenticated = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: 'How can I sleep better?' });
    expect(unauthenticated.status).toBe(401);

    const token = await createToken();
    const invalid = await request(app)
      .post('/api/v1/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'How can I sleep better?',
        history: Array.from({ length: 7 }, () => ({ role: 'user', text: 'Earlier question' })),
      });

    expect(invalid.status).toBe(400);
    expect(generateAssistantReply).not.toHaveBeenCalled();
  });

  test('rejects personal identifiers before contacting Gemini', async () => {
    const token = await createToken();
    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'My email is person@example.com. How can I sleep better?' });

    expect(response.status).toBe(422);
    expect(response.body.data.message).toMatch(/For privacy/);
    expect(generateAssistantReply).not.toHaveBeenCalled();
  });

  test('returns a reply without persisting identifying request data', async () => {
    const token = await createToken();
    const history = [
      { role: 'user', text: 'What is sleep hygiene?' },
      { role: 'assistant', text: 'It means habits that support restful sleep.' },
    ];
    generateAssistantReply.mockResolvedValue('Try keeping a regular sleep schedule.');

    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'How can I improve it?', history });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'success',
      data: { reply: 'Try keeping a regular sleep schedule.' },
    });
    expect(generateAssistantReply).toHaveBeenCalledWith({ message: 'How can I improve it?', history });
  });

  test('returns a safe generic response for provider failures', async () => {
    const token = await createToken();
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    generateAssistantReply.mockRejectedValue(new GeminiServiceError('quota'));

    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'What are general sleep habits?' });

    expect(response.status).toBe(503);
    expect(response.body.message).toMatch(/free usage limit/i);
    expect(response.body.message).not.toMatch(/API key|stack/i);
    expect(errorSpy).toHaveBeenCalledWith('[Gemini] upstream request failed', expect.objectContaining({
      category: 'quota',
      model: expect.any(String),
    }));
  });
});
