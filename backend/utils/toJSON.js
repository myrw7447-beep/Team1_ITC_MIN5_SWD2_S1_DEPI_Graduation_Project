/**
 * Global Mongoose plugin that normalizes JSON output across all models:
 * - maps `_id` to `id` (string)
 * - omits `_id` and `__v`
 * - strips `password` from serialized output
 */
module.exports = (schema) => {
  schema.set('toJSON', {
    versionKey: false,
    transform: (doc, ret) => {
      if (ret._id !== undefined) {
        ret.id = ret._id.toString();
        delete ret._id;
      }
      delete ret.password;
      return ret;
    },
  });
};
