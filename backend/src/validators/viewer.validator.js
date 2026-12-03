import { z } from 'zod';

export const verifyGiftSchema = z.object({
  accessCode: z.string().regex(/^\d{6}$/, 'Access code must contain six digits.'),
}).strict();
