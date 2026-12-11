const { z } = require('zod');

exports.createMedSchema = z.object({
  name: z.string().trim().min(1),
  dose: z.string().trim().min(1),
  frequency: z.string().trim().min(1),
  duration: z.string().trim().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
});

exports.updateMedSchema = z
  .object({
    name: z.string().trim().min(1),
    dose: z.string().trim().min(1),
    frequency: z.string().trim().min(1),
    duration: z.string().trim(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().nullable(),
    isActive: z.boolean(),
  })
  .partial();
