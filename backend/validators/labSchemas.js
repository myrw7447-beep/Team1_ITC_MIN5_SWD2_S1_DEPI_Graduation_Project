const { z } = require('zod');

const fields = {
  testName: z.string().trim().min(1),
  value: z.number(),
  unit: z.string().trim().min(1),
  referenceMin: z.number(),
  referenceMax: z.number(),
  valueText: z.string().trim().min(1),
  state: z.enum(['completed', 'pending']),
  // Manual status, used only when no numeric value + reference range is given.
  status: z.enum(['normal', 'high', 'low']),
  date: z.coerce.date(),
};

const boundsOk = (d) =>
  d.referenceMin === undefined ||
  d.referenceMax === undefined ||
  d.referenceMax >= d.referenceMin;

const boundsMessage = { message: 'referenceMax must be >= referenceMin' };

exports.createLabSchema = z
  .object({ ...fields })
  .partial({
    value: true,
    unit: true,
    referenceMin: true,
    referenceMax: true,
    valueText: true,
    state: true,
    status: true,
    date: true,
  })
  .refine(boundsOk, boundsMessage);

exports.updateLabSchema = z
  .object({ ...fields })
  .partial()
  .refine(boundsOk, boundsMessage);
