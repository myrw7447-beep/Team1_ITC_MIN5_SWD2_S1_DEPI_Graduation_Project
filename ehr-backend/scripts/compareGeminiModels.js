const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  quiet: true,
});

const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash'];
const TIMEOUT_MS = 30000;

function getErrorFields(error) {
  let details = {};
  const body = error?.body || error?.response?.data || error?.response?.body;

  if (typeof body === 'string') {
    try {
      details = JSON.parse(body);
    } catch {
      details = {};
    }
  } else if (body && typeof body === 'object') {
    details = body;
  }

  const googleError = details.error || details;
  const rawStatus = error?.statusCode ?? error?.response?.status ?? error?.status;
  const numericStatus = Number(rawStatus);
  const httpStatus = Number.isInteger(numericStatus) && numericStatus >= 100 && numericStatus <= 599
    ? numericStatus
    : (Number.isInteger(Number(googleError.code)) && Number(googleError.code) >= 100
      ? Number(googleError.code)
      : null);
  const rawApiCode = typeof googleError.status === 'string'
    ? googleError.status
    : (typeof googleError.code === 'string' && !/^\d+$/.test(googleError.code) ? googleError.code : null);
  const googleApiCode = rawApiCode && /^[A-Z][A-Z0-9_]{1,63}$/.test(rawApiCode) ? rawApiCode : null;
  const rawNetworkCode = error?.code || error?.cause?.code;
  const networkCode = typeof rawNetworkCode === 'string' && /^[A-Z0-9_]{2,32}$/.test(rawNetworkCode)
    ? rawNetworkCode
    : null;

  return { httpStatus, googleApiCode, networkCode };
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    for (const model of MODELS) {
      console.log(JSON.stringify({ model, requestSucceeded: false, httpStatus: null, googleApiCode: null, networkCode: null, elapsedMs: 0 }));
    }
    process.exitCode = 1;
    return;
  }

  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: TIMEOUT_MS,
      retryOptions: { attempts: 1 },
    },
  });

  for (const model of MODELS) {
    const startedAt = performance.now();
    try {
      const response = await ai.models.generateContent({
        model,
        contents: 'Reply with OK.',
      });
      const responseReceived = typeof response.text === 'string' && response.text.trim().length > 0;
      console.log(JSON.stringify({
        model,
        requestSucceeded: responseReceived,
        httpStatus: responseReceived ? 200 : null,
        googleApiCode: null,
        networkCode: null,
        elapsedMs: Math.round(performance.now() - startedAt),
      }));
      if (!responseReceived) process.exitCode = 1;
    } catch (error) {
      console.log(JSON.stringify({
        model,
        requestSucceeded: false,
        ...getErrorFields(error),
        elapsedMs: Math.round(performance.now() - startedAt),
      }));
      process.exitCode = 1;
    }
  }
}

main().catch(() => {
  for (const model of MODELS) {
    console.log(JSON.stringify({ model, requestSucceeded: false, httpStatus: null, googleApiCode: null, networkCode: null, elapsedMs: 0 }));
  }
  process.exitCode = 1;
});
