const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/sendResponse');
const { generateAssistantReply, GeminiServiceError } = require('../services/geminiService');

const sensitivePatterns = [
  /\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/i,
  /(?:\+?\d[\d\s().-]{8,}\d)/,
  /\b(?:mrn|medical record(?: number| id)?|patient id|national id|date of birth|dob)\s*(?:is|:|#|-)?\s*[\w/-]+/i,
  /\bmy\s+(?:name is|medical record|lab(?:oratory)? results?|test results?|diagnosis|prescription)\b/i,
  /\b(?:i was diagnosed with|my (?:blood test|scan|x-ray) shows|i was born on)\b/i,
  /\b(?:my name is|my full name is)\s+[A-Z][\p{L}'-]+/iu,
  /(?:اسمي\s+\S+|رقم\s+(?:المريض|الملف|الهوية|قومي)|تاريخ\s+ميلادي|مواليد\s+\d|نتيجة\s+تحالِيلي|نتائج\s+تحالِيلي|تشخيصي|تم\s+تشخيصي|روشتتي|وصفتي\s+الطبية)/u,
];

const safeProviderMessages = {
  not_configured: 'The assistant is not configured yet.',
  invalid_api_key: 'The assistant is temporarily unavailable.',
  authentication_error: 'The assistant is temporarily unavailable.',
  model_not_found: 'The assistant is temporarily unavailable.',
  permission_denied: 'The assistant is temporarily unavailable.',
  network_error: 'The assistant is temporarily unavailable. Please try again later.',
  sdk_unavailable: 'The assistant is temporarily unavailable. Please try again later.',
  temporary_failure: 'Google is temporarily unavailable after several attempts.',
  quota: 'The assistant has reached its current free usage limit. Try again later.',
  timeout: 'The assistant took too long to respond. Please try again.',
  provider_unavailable: 'The assistant is temporarily unavailable. Please try again later.',
};

function containsSensitiveDetails(message, history) {
  const text = [message, ...history.map((item) => item.text)].join('\n');
  return sensitivePatterns.some((pattern) => pattern.test(text));
}

exports.chat = catchAsync(async (req, res, next) => {
  const { message, history } = req.body;

  if (containsSensitiveDetails(message, history)) {
    return next(new AppError(
      'For privacy, remove names, contact details, identifiers, and personal record information before asking a general question.',
      422
    ));
  }

  try {
    const reply = await generateAssistantReply({ message, history });
    return sendResponse(res, 200, { reply });
  } catch (error) {
    if (!(error instanceof GeminiServiceError)) throw error;

    const details = error.diagnostics || {};
    console.error('[Gemini] upstream request failed', {
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      category: error.code,
      errorName: details.errorName || 'GeminiServiceError',
      httpStatus: details.httpStatus || null,
      googleApiCode: details.googleApiCode || null,
      message: details.message || 'Google API request failed.',
    });

    const messageText = safeProviderMessages[error.code] || safeProviderMessages.provider_unavailable;
    return res.status(503).json({ status: 'error', message: messageText });
  }
});

exports.containsSensitiveDetails = containsSensitiveDetails;
