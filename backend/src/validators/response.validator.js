import { z } from 'zod';

export const createResponseSchema = z.object({
  answer: z.enum(['yes', 'no']).optional(),
  thankYouMessage: z.string().trim().max(2000).optional(),
}).strict();
