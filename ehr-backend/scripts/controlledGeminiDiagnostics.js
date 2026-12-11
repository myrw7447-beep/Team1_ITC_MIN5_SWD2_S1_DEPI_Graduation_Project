const fs = require('fs');
const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  quiet: true,
});

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const TIMEOUT_MS = 30000;
const USER_MESSAGE = 'How can I build a healthy sleep routine?';
const TEST_HISTORY = [
  { role: 'user', text: 'What is sleep hygiene?' },
  { role: 'assistant', text: 'Sleep hygiene means habits that support restful sleep.' },
  { role: 'user', text: 'Why can a regular bedtime be helpful?' },
  { role: 'assistant', text: 'A regular bedtime can support a steady sleep routine.' },
];

function loadSystemInstruction() {
  const servicePath = path.resolve(__dirname, '../src/services/geminiService.js');
  const source = fs.readFileSync(servicePath, 'utf8');
  const match = source.match(/const SYSTEM_INSTRUCTION = `([\s\S]*?)`;/);
  if (!match) throw new Error('Could not load the service system instruction');
  return match[1];
}

function errorFields(error) {
  let body = error?.body || error?.response?.data || error?.response?.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const googleError = body?.error || body || {};
  const statusValue = error?.statusCode ?? error?.response?.status ?? error?.status;
  const httpStatus = [statusValue, googleError.code]
    .map((value) => value !== null && value !== undefined && /^\d+$/.test(String(value)) ? Number(value) : null)
    .find((value) => Number.isInteger(value) && value >= 100 && value <= 599) || null;
  const rawGoogleApiCode = typeof googleError.status === 'string'
    ? googleError.status
    : googleError.code;
  const googleApiCode = (typeof rawGoogleApiCode === 'string' && /^[A-Z][A-Z0-9_]{1,63}$/.test(rawGoogleApiCode)) ||
    (typeof rawGoogleApiCode === 'number' && Number.isInteger(rawGoogleApiCode))
    ? rawGoogleApiCode
    : null;
  const rawCauseCode = error?.cause?.code;
  const causeCode = typeof rawCauseCode === 'string' && /^[A-Z0-9_]{2,32}$/.test(rawCauseCode) ? rawCauseCode : null;
  const rawCauseHostname = error?.cause?.hostname;
  const causeHostname = typeof rawCauseHostname === 'string' && /^[A-Za-z0-9.-]{1,253}$/.test(rawCauseHostname)
    ? rawCauseHostname
    : null;
  const rawErrorName = error?.name;
  const errorName = typeof rawErrorName === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(rawErrorName)
    ? rawErrorName
    : 'Error';

  // Never emit raw SDK messages: some SDK error classes include response bodies.
  let errorMessage = 'Error message omitted to protect request and response data.';
  if (causeCode === 'ENOTFOUND' && causeHostname) {
    errorMessage = `DNS lookup failed for ${causeHostname}.`;
  } else if (causeCode && ['ECONNREFUSED', 'ECONNRESET', 'EAI_AGAIN', 'ETIMEDOUT', 'ENETUNREACH', 'EHOSTUNREACH'].includes(causeCode)) {
    errorMessage = `Network connection failed (${causeCode}).`;
  } else if (httpStatus) {
    errorMessage = `Request failed with HTTP ${httpStatus}${googleApiCode ? ` (${googleApiCode})` : ''}.`;
  } else if (/timeout|timed out|aborterror|requestabortederror/i.test(errorName)) {
    errorMessage = 'Request timed out or was aborted.';
  } else if (/fetch failed|network error/i.test(errorName)) {
    errorMessage = 'Network request failed.';
  }

  return { errorName, errorMessage, causeCode, causeHostname, httpStatus, googleApiCode };
}

function countInputCharacters(systemInstruction, history) {
  return systemInstruction.length + USER_MESSAGE.length + history.reduce((total, item) => total + item.text.length, 0);
}

async function runTest(ai, systemInstruction, test) {
  const contents = test.history.map(({ role, text }) => ({
    role: role === 'assistant' ? 'model' : 'user',
    parts: [{ text }],
  }));
  contents.push({ role: 'user', parts: [{ text: USER_MESSAGE }] });

  const result = {
    testName: test.testName,
    requestSucceeded: false,
    errorName: null,
    errorMessage: null,
    causeCode: null,
    causeHostname: null,
    httpStatus: null,
    googleApiCode: null,
    elapsedMs: 0,
    model: MODEL,
    maxOutputTokens: test.maxOutputTokens,
    historyMessageCount: test.history.length,
    // Counts the system instruction plus all user/model text sent to Gemini.
    totalInputCharacters: countInputCharacters(systemInstruction, test.history),
  };
  const startedAt = performance.now();

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.25,
        maxOutputTokens: test.maxOutputTokens,
      },
    });
    result.requestSucceeded = typeof response.text === 'string' && response.text.trim().length > 0;
    result.httpStatus = result.requestSucceeded ? 200 : null;
  } catch (error) {
    Object.assign(result, errorFields(error));
  }

  result.elapsedMs = Math.round(performance.now() - startedAt);
  return result;
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.log('GEMINI_API_KEY is missing in ehr-backend/.env; no provider requests were sent.');
    process.exitCode = 1;
    return;
  }

  const systemInstruction = loadSystemInstruction();
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: TIMEOUT_MS,
      retryOptions: { attempts: 1 },
    },
  });

  const tests = [
    { testName: 'Test A', history: [], maxOutputTokens: 800 },
    { testName: 'Test B', history: TEST_HISTORY, maxOutputTokens: 800 },
    { testName: 'Test C', history: TEST_HISTORY, maxOutputTokens: 256 },
  ];
  const results = [];

  // Sequential execution: exactly one SDK request for each test, with SDK retries disabled.
  for (const test of tests) results.push(await runTest(ai, systemInstruction, test));

  for (const result of results) console.log(JSON.stringify(result));

  console.log('\n| Test | Succeeded | HTTP | Google code | Elapsed ms | Model | Max output | History msgs | Input chars |');
  console.log('|---|---:|---:|---|---:|---|---:|---:|---:|');
  for (const result of results) {
    console.log(`| ${result.testName} | ${result.requestSucceeded} | ${result.httpStatus ?? '—'} | ${result.googleApiCode ?? '—'} | ${result.elapsedMs} | ${result.model} | ${result.maxOutputTokens} | ${result.historyMessageCount} | ${result.totalInputCharacters} |`);
  }

  const [a, b, c] = results;
  console.log('\nControlled comparison: A→B changes only history; B→C changes only maxOutputTokens. A single run shows association only, not proof of causation.');
  console.log(`A→B: ${a.requestSucceeded === b.requestSucceeded ? 'same outcome' : 'outcome changed'}; elapsed difference ${b.elapsedMs - a.elapsedMs} ms.`);
  console.log(`B→C: ${b.requestSucceeded === c.requestSucceeded ? 'same outcome' : 'outcome changed'}; elapsed difference ${c.elapsedMs - b.elapsedMs} ms.`);
}

main().catch(() => {
  console.log('Diagnostic setup failed before results could be collected. No request content or secrets were printed.');
  process.exitCode = 1;
});
