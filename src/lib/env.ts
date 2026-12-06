import { z } from 'zod';

const envSchema = z.object({
  SERPAPI_API_KEY: z.string().min(1, 'SERPAPI_API_KEY is required'),
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),
  OPENAI_MODEL: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema>;

export function getEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  const parsed = envSchema.safeParse(source);

  if (!parsed.success) {
    const invalid = parsed.error.issues
      .map((issue) => issue.path.join('.'))
      .join(', ');
    throw new Error(`Invalid environment: ${invalid}`);
  }

  return parsed.data;
}
