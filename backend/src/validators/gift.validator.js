import { z } from 'zod';

const formBoolean = z.preprocess((value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}, z.boolean());

const title = z.string().trim().min(1).max(120);
const recipientName = z.string().trim().min(1).max(100);
const wishStatement = z.string().trim().max(300);
const letter = z.string().trim().max(10000);
const surpriseQuestion = z.string().trim().max(500);
const photoCaptions = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return [];
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}, z.array(z.string().trim().max(300)).max(10).default([]));

export const createGiftSchema = z.object({
  title,
  recipientName,
  wishStatement: wishStatement.optional().default(''),
  photoCaptions,
  letter: letter.optional().default(''),
  surpriseEnabled: formBoolean.optional().default(false),
  surpriseQuestion: surpriseQuestion.optional().default(''),
  noButtonEnabled: formBoolean.optional().default(false),
}).strict();

export const updateGiftSchema = z.object({
  title: title.optional(),
  recipientName: recipientName.optional(),
  wishStatement: wishStatement.optional(),
  photoCaptions: photoCaptions.optional(),
  letter: letter.optional(),
  surpriseEnabled: formBoolean.optional(),
  surpriseQuestion: surpriseQuestion.optional(),
  noButtonEnabled: formBoolean.optional(),
}).strict();
