const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

exports.createUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(['patient', 'doctor', 'admin']),
});

exports.updateUserSchema = z
  .object({
    name: z.string().trim().min(2).optional(),
    email: z.string().trim().email().optional(),
    isActive: z.boolean().optional(),
    role: z.enum(['patient', 'doctor', 'admin']).optional(),
  })
  .partial();

exports.linkDoctorsSchema = z.object({
  doctors: z.array(objectId),
});
