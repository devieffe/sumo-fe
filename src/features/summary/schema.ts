import { z } from 'zod';

const NAME_PATTERN = /^[\p{L}\p{M}\s'.-]+$/u;
const MAX_NAME_LENGTH = 60;

export const querySchema = z
  .string()
  .max(MAX_NAME_LENGTH, 'Name is too long')
  .refine(
    (value) => value.trim().length > 0 && NAME_PATTERN.test(value),
    { message: 'Invalid query' },
  );

export const summarizeRequestSchema = z.object({
  topic: querySchema,
});

export type SummarizeRequest = z.infer<typeof summarizeRequestSchema>;
