const { z } = require('zod');

const historyMessage = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().trim().min(1).max(250),
});

exports.chat = {
  body: z.object({
    message: z.string({ required_error: 'Message is required' }).trim().min(1, 'Message is required').max(500, 'Message is too long'),
    history: z.array(historyMessage).max(6, 'Conversation history is too long').default([]),
  }),
};
