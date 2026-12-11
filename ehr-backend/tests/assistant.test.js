jest.mock('../src/services/geminiService', () => {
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

const h = require('./helpers');
const { generateAssistantReply, GeminiServiceError } = require('../src/services/geminiService');

let token;

beforeAll(async () => h.connect());
afterAll(async () => h.disconnect());
beforeEach(async () => {
  await h.reset();
  const user = await h.makeUser('patient', 'assistant@test.com');
  token = user.token;
  generateAssistantReply.mockReset();
});
afterEach(() => jest.restoreAllMocks());

describe('POST /assistant/chat', () => {
  it('requires an authenticated user', async () => {
    const res = await h.api().post('/api/v1/assistant/chat').send({ message: 'How can I sleep better?' });
    expect(res.status).toBe(401);
    expect(generateAssistantReply).not.toHaveBeenCalled();
  });

  it('rejects empty messages and oversized history before contacting Gemini', async () => {
    const empty = await h.api().post('/api/v1/assistant/chat').set(h.auth(token)).send({ message: '   ' });
    expect(empty.status).toBe(400);

    const longHistory = Array.from({ length: 7 }, () => ({ role: 'user', text: 'Earlier question' }));
    const oversized = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'How can I sleep better?', history: longHistory });
    expect(oversized.status).toBe(400);
    expect(generateAssistantReply).not.toHaveBeenCalled();
  });

  it('rejects obvious personal identifiers before any data reaches Gemini', async () => {
    const res = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'My email is person@example.com. How can I sleep better?' });

    expect(res.status).toBe(422);
    expect(res.body.data.message).toMatch(/For privacy/);
    expect(generateAssistantReply).not.toHaveBeenCalled();
  });

  it('sends only the general question and bounded conversation history to Gemini', async () => {
    generateAssistantReply.mockResolvedValue('Try keeping a regular sleep schedule.');
    const history = [{ role: 'user', text: 'What is sleep hygiene?' }, { role: 'assistant', text: 'It means habits that support sleep.' }];
    const res = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'How can I improve it?', history });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'success', data: { reply: 'Try keeping a regular sleep schedule.' } });
    expect(generateAssistantReply).toHaveBeenCalledWith({ message: 'How can I improve it?', history });
    expect(JSON.stringify(generateAssistantReply.mock.calls[0])).not.toContain('assistant@test.com');
  });

  it('returns a safe response when Gemini free-tier quota is exhausted', async () => {
    generateAssistantReply.mockRejectedValue(new GeminiServiceError('quota'));
    const res = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'What are some general sleep habits?' });

    expect(res.status).toBe(503);
    expect(res.body.message).toMatch(/free usage limit/i);
    expect(res.body.message).not.toMatch(/API key|stack|registry/i);
  });

  it('logs only safe provider diagnostics and keeps the API response generic', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    generateAssistantReply.mockRejectedValue(new GeminiServiceError('invalid_api_key', {
      errorName: 'GoogleGenerativeAIError',
      httpStatus: 403,
      googleApiCode: 'PERMISSION_DENIED',
      message: 'Google rejected the configured API key.',
    }));
    const res = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'What are general ways to improve sleep?' });

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', message: 'The assistant is temporarily unavailable.' });
    expect(errorSpy).toHaveBeenCalledWith('[Gemini] upstream request failed', expect.objectContaining({
      errorName: 'GoogleGenerativeAIError',
      httpStatus: 403,
      googleApiCode: 'PERMISSION_DENIED',
      model: expect.any(String),
    }));
    const logged = JSON.stringify(errorSpy.mock.calls);
    expect(logged).not.toContain('What are general ways to improve sleep?');
    expect(logged).not.toMatch(/AIza|Bearer|medical record|diagnosis/i);
  });

  it('explains that Google remains temporarily unavailable after retries', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    generateAssistantReply.mockRejectedValue(new GeminiServiceError('temporary_failure', {
      errorName: 'GoogleGenAiDefaultError',
      httpStatus: 504,
      googleApiCode: 'DEADLINE_EXCEEDED',
      message: 'Google remained unavailable after the bounded retry attempts.',
    }));
    const res = await h.api().post('/api/v1/assistant/chat').set(h.auth(token))
      .send({ message: 'What are some general sleep habits?' });

    expect(res.status).toBe(503);
    expect(res.body.message).toMatch(/Google is temporarily unavailable after several attempts/i);
    expect(errorSpy).toHaveBeenCalledWith('[Gemini] upstream request failed', expect.objectContaining({
      httpStatus: 504,
      googleApiCode: 'DEADLINE_EXCEEDED',
    }));
  });
});
