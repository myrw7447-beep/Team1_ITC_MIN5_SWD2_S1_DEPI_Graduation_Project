const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  quiet: true,
});

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const TIMEOUT_MS = 30000;

function getGoogleErrorDetails(error) {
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
  const httpStatus = [rawStatus, googleError.code]
    .map((value) => (value !== null && value !== undefined && /^\d+$/.test(String(value)) ? Number(value) : null))
    .find((value) => Number.isInteger(value) && value >= 100 && value <= 599) || null;
  const rawGoogleApiStatus = typeof googleError.status === 'string' ? googleError.status : null;
  const googleApiStatus = rawGoogleApiStatus && /^[A-Z][A-Z0-9_]{1,63}$/.test(rawGoogleApiStatus)
    ? rawGoogleApiStatus
    : null;
  const rawGoogleApiCode = googleError.code;
  const googleApiCode = typeof rawGoogleApiCode === 'number' && Number.isInteger(rawGoogleApiCode)
    ? rawGoogleApiCode
    : (typeof rawGoogleApiCode === 'string' && /^[A-Z][A-Z0-9_]{1,63}$/.test(rawGoogleApiCode)
      ? rawGoogleApiCode
      : null);
  const rawNetworkCode = error?.code || error?.cause?.code;
  const networkCode = typeof rawNetworkCode === 'string' && /^[A-Z0-9_]{2,32}$/.test(rawNetworkCode) ? rawNetworkCode : null;
  const rawCauseCode = error?.cause?.code;
  const causeCode = typeof rawCauseCode === 'string' && /^[A-Z0-9_]{2,32}$/.test(rawCauseCode) ? rawCauseCode : null;
  const rawCauseHostname = error?.cause?.hostname;
  const causeHostname = typeof rawCauseHostname === 'string' && /^[A-Za-z0-9.-]{1,253}$/.test(rawCauseHostname)
    ? rawCauseHostname
    : null;

  return { httpStatus, googleApiStatus, googleApiCode, networkCode, causeCode, causeHostname };
}

async function main() {
  const startedAt = performance.now();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    console.log(JSON.stringify({
      model: MODEL,
      requestSucceeded: false,
      httpStatus: null,
      googleApiStatus: null,
      googleApiCode: null,
      errorName: 'ConfigurationError',
      causeCode: null,
      causeHostname: null,
      networkCode: null,
      elapsedMs: Math.round(performance.now() - startedAt),
    }));
    process.exitCode = 1;
    return;
  }

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: TIMEOUT_MS,
        retryOptions: { attempts: 1 },
      },
    });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: 'Reply with the word OK.',
    });

    const elapsedMs = Math.round(performance.now() - startedAt);
    const responseIsOk = typeof response.text === 'string' && response.text.trim().toUpperCase() === 'OK';
    console.log(JSON.stringify({
      requestSucceeded: true,
      httpStatus: 200,
      googleApiStatus: null,
      googleApiCode: null,
      errorName: null,
      causeCode: null,
      causeHostname: null,
      networkCode: null,
      elapsedMs,
      model: MODEL,
      responseIsOk,
    }));
  } catch (error) {
    const elapsedMs = Math.round(performance.now() - startedAt);
    const diagnostics = getGoogleErrorDetails(error);
    console.log(JSON.stringify({
      requestSucceeded: false,
      ...diagnostics,
      errorName: typeof error?.name === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(error.name) ? error.name : 'Error',
      elapsedMs,
      model: MODEL,
    }));
    process.exitCode = 1;
  }
}

main();
