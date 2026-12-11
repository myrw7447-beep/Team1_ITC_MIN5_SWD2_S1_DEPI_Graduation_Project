const { safeProviderDiagnostics, generateWithRetry } = require('../src/services/geminiService');

afterEach(() => jest.restoreAllMocks());

describe('safe Gemini provider diagnostics', () => {
  it('extracts status and Google API code without copying the provider message', () => {
    const error = new Error('Provider error response');
    error.name = 'GoogleGenAiDefaultError';
    error.statusCode = 404;
    error.body = JSON.stringify({
      error: {
        code: 404,
        status: 'NOT_FOUND',
        message: 'models/gemini-example was not found; echoed patient diagnosis: private detail',
      },
    });

    const result = safeProviderDiagnostics(error);
    expect(result).toEqual({
      code: 'model_not_found',
      diagnostics: {
        errorName: 'GoogleGenAiDefaultError',
        httpStatus: 404,
        googleApiCode: 'NOT_FOUND',
        message: 'The configured Gemini model was not found or does not support this request.',
      },
    });
    expect(JSON.stringify(result)).not.toContain('private detail');
  });

  it('classifies invalid key, quota, permission, timeout, and DNS failures', () => {
    const cases = [
      [{ statusCode: 400, body: JSON.stringify({ error: { status: 'INVALID_ARGUMENT', message: 'API key not valid' } }) }, 'invalid_api_key', 400, 'INVALID_ARGUMENT'],
      [{ statusCode: 401, body: JSON.stringify({ error: { status: 'UNAUTHENTICATED', message: 'Unauthorized' } }) }, 'authentication_error', 401, 'UNAUTHENTICATED'],
      [{ statusCode: 429, body: JSON.stringify({ error: { status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' } }) }, 'quota', 429, 'RESOURCE_EXHAUSTED'],
      [{ statusCode: 403, body: JSON.stringify({ error: { status: 'PERMISSION_DENIED', message: 'Permission denied' } }) }, 'permission_denied', 403, 'PERMISSION_DENIED'],
      [{ name: 'RequestTimeoutError', message: 'Request timed out' }, 'timeout', null, null],
      [{ name: 'TypeError', code: 'ENOTFOUND', message: 'fetch failed' }, 'network_error', null, null],
    ];

    for (const [input, code, httpStatus, googleApiCode] of cases) {
      const result = safeProviderDiagnostics(Object.assign(new Error(input.message || 'Provider failure'), input));
      expect(result.code).toBe(code);
      expect(result.diagnostics.httpStatus).toBe(httpStatus);
      expect(result.diagnostics.googleApiCode).toBe(googleApiCode);
    }
  });

  it('never returns provider text that could contain medical content or credentials', () => {
    const error = Object.assign(new Error('API key not valid; request contained private diagnosis and secret text'), {
      statusCode: 400,
      body: JSON.stringify({ error: { status: 'INVALID_ARGUMENT', message: 'API key not valid; patient diagnosis private detail' } }),
    });

    const result = safeProviderDiagnostics(error);
    expect(result.diagnostics.message).toBe('Google rejected the configured API key.');
    expect(JSON.stringify(result)).not.toMatch(/patient diagnosis|private detail|secret text|AIza/i);
  });

  it('retries temporary 503, 504, and DEADLINE_EXCEEDED failures with exponential delays', async () => {
    const warnings = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const request = jest.fn()
      .mockRejectedValueOnce(Object.assign(new Error('temporarily unavailable'), { statusCode: 503 }))
      .mockRejectedValueOnce(Object.assign(new Error('deadline exceeded'), {
        statusCode: 504,
        body: JSON.stringify({ error: { code: 504, status: 'DEADLINE_EXCEEDED', message: 'Deadline exceeded' } }),
      }))
      .mockResolvedValue({ text: 'Mock response used only by this unit test.' });
    const delays = [];
    const sleep = async (milliseconds) => delays.push(milliseconds);

    const result = await generateWithRetry(request, sleep);

    expect(result.text).toBe('Mock response used only by this unit test.');
    expect(request).toHaveBeenCalledTimes(3);
    expect(delays).toEqual([500, 1000]);
    expect(warnings).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(warnings.mock.calls)).not.toContain('Mock response used only by this unit test.');
  });

  it('retries an SDK timeout while keeping the attempt limit bounded', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const request = jest.fn()
      .mockRejectedValueOnce(Object.assign(new Error('Request timed out'), { name: 'RequestTimeoutError' }))
      .mockResolvedValue({ text: 'Mock response used only by this unit test.' });
    const delays = [];

    await expect(generateWithRetry(request, async (milliseconds) => delays.push(milliseconds)))
      .resolves.toEqual({ text: 'Mock response used only by this unit test.' });
    expect(request).toHaveBeenCalledTimes(2);
    expect(delays).toEqual([500]);
  });

  it('does not retry invalid API key, authentication, validation, quota, or network errors', async () => {
    const nonRetryableErrors = [
      Object.assign(new Error('API key not valid'), { statusCode: 400 }),
      Object.assign(new Error('Unauthorized'), { statusCode: 401 }),
      Object.assign(new Error('Validation error'), { statusCode: 422 }),
      Object.assign(new Error('Quota exceeded'), { statusCode: 429 }),
      Object.assign(new Error('timeout from bad request'), { statusCode: 400 }),
      Object.assign(new Error('fetch failed'), { code: 'ENOTFOUND' }),
    ];

    for (const error of nonRetryableErrors) {
      const request = jest.fn().mockRejectedValue(error);
      const sleep = jest.fn();
      await expect(generateWithRetry(request, sleep)).rejects.toBe(error);
      expect(request).toHaveBeenCalledTimes(1);
      expect(sleep).not.toHaveBeenCalled();
    }
  });

  it('stops after three failed temporary provider attempts', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const finalError = Object.assign(new Error('Google unavailable'), { statusCode: 503 });
    const request = jest.fn().mockRejectedValue(finalError);
    const delays = [];

    await expect(generateWithRetry(request, async (milliseconds) => delays.push(milliseconds))).rejects.toBe(finalError);
    expect(request).toHaveBeenCalledTimes(3);
    expect(delays).toEqual([500, 1000]);
  });
});
