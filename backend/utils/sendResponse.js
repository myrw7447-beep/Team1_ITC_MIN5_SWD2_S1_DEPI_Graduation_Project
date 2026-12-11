/**
 * Send a single-resource or action jSend success response.
 * @param {import('express').Response} res
 * @param {number} statusCode
 * @param {Record<string, unknown>} data
 */
exports.sendResponse = (res, statusCode, data) =>
  res.status(statusCode).json({ status: 'success', data });

/**
 * Send a paginated list jSend success response.
 * @param {import('express').Response} res
 * @param {string} key
 * @param {unknown[]} docs
 * @param {{ page: number, limit: number, total: number, totalPages: number }} pagination
 */
exports.sendList = (res, key, docs, pagination) =>
  res.status(200).json({
    status: 'success',
    results: docs.length,
    pagination,
    data: { [key]: docs },
  });
