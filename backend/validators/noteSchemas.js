const { z } = require('zod');

exports.createNoteSchema = z.object({
  title: z.string().trim().max(200).optional(),
  text: z.string().trim().min(1).max(2000),
  date: z.coerce.date().optional(),
});

exports.updateNoteSchema = z
  .object({
    title: z.string().trim().max(200),
    text: z.string().trim().min(1).max(2000),
    date: z.coerce.date(),
  })
  .partial();
