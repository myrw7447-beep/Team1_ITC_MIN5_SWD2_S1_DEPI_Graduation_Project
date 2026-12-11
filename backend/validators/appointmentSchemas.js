const { z } = require('zod');

exports.createApptSchema = z.object({
  date: z.coerce.date(),
  reason: z.string().trim().min(1),
});

exports.updateApptSchema = z
  .object({
    date: z.coerce.date(),
    reason: z.string().trim().min(1),
    status: z.enum(['scheduled', 'completed', 'cancelled']),
  })
  .partial();
