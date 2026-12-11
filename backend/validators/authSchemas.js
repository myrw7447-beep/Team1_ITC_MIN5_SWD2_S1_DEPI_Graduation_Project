const { z } = require('zod');

exports.registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']).optional(),
  bloodType: z.string().trim().optional(),
});

exports.loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

exports.updatePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});
