const { safeProviderDiagnostics, generateWithRetry } = require('../services/geminiService');

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Gemini provider handling', () => {
  test('extracts safe diagnostics without provider text', () => {
    const error = Object.assign(new Error('Provider error response'), {
      name: 'GoogleGenerativeAIError',
      statusCode: 404,
      body: JSON.stringify({
        error: {
          code: 404,
          status: 'NOT_FOUND',
          message: 'models/example was not found; private diagnosis',
        },
      }),
    });

    const result = safeProviderDiagnostics(error);

    expect(result).toEqual({
      code: 'model_not_found',
      diagnostics: {
        errorName: 'GoogleGenerativeAIError',
        httpStatus: 404,
        googleApiCode: 'NOT_FOUND',
        message: 'The configured Gemini model was not found or does not support this request.',
      },
    });
    expect(JSON.stringify(result)).not.toContain('private diagnosis');
  });

  test('retries temporary failures with bounded exponential delays', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const request = jest.fn()
      .mockRejectedValueOnce(Object.assign(new Error('temporarily unavailable'), { statusCode: 503 }))
      .mockRejectedValueOnce(Object.assign(new Error('deadline exceeded'), { statusCode: 504 }))
      .mockResolvedValue({ text: 'Mock response' });
    const delays = [];

    await expect(generateWithRetry(request, async (milliseconds) => delays.push(milliseconds)))
      .resolves.toEqual({ text: 'Mock response' });
    expect(request).toHaveBeenCalledTimes(3);
    expect(delays).toEqual([500, 1000]);
  });

  test('does not retry non-transient provider failures', async () => {
    const request = jest.fn().mockRejectedValue(
      Object.assign(new Error('API key not valid'), { statusCode: 400 })
    );
    const sleep = jest.fn();

    await expect(generateWithRetry(request, sleep)).rejects.toThrow('API key not valid');
    expect(request).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});
