import { z } from 'zod';

const LATIN_NAME = /^[a-zA-Z\s'.-]+$/;

export const querySchema = z.string().refine(
  (value) => value.trim().length > 0 && LATIN_NAME.test(value),
  { message: 'Invalid query' },
);

export const summarizeRequestSchema = z.object({
  topic: querySchema,
});

export type SummarizeRequest = z.infer<typeof summarizeRequestSchema>;
