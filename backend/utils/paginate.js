/**
 * Shared Mongoose pagination helper with whitelisted sorting to prevent injection.
 * @param {import('mongoose').Model} Model
 * @param {Record<string, unknown>} filter
 * @param {Record<string, unknown>} qs
 * @param {{ sortable?: string[], defaultSort?: string, populate?: unknown }} [options]
 */
exports.paginate = async (
  Model,
  filter,
  qs,
  { sortable = [], defaultSort = '-createdAt', populate } = {}
) => {
  const page = Math.max(parseInt(qs.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(qs.limit, 10) || 10, 1), 100);

  let sort = defaultSort;
  if (typeof qs.sort === 'string' && sortable.includes(qs.sort.replace(/^-/, ''))) {
    sort = qs.sort;
  }

  let query = Model.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);

  if (populate) {
    query = query.populate(populate);
  }

  const [docs, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return {
    docs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
