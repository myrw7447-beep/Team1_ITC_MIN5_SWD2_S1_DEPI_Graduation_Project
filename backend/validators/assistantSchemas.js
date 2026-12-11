const { z } = require('zod');

const historyMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().trim().min(1).max(250),
});

exports.assistantChatSchema = z.object({
  message: z.string({ required_error: 'Message is required' })
    .trim()
    .min(1, 'Message is required')
    .max(500, 'Message is too long'),
  history: z.array(historyMessageSchema).max(6, 'Conversation history is too long').default([]),
});
