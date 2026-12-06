import { getEnv } from '@/lib/env';
import { SummaryError } from '@/lib/errors';
import { createOpenAIProvider } from './providers/openai';
import { createSerpApiProvider } from './providers/serpapi';
import { summarizeRequestSchema } from './schema';
import type { SummaryDependencies, SummaryResult } from './types';

const ERROR_MSG = 'No results.';

function createDefaultDependencies(): SummaryDependencies {
  const env = getEnv();

  return {
    search: createSerpApiProvider(env.SERPAPI_API_KEY),
    summary: createOpenAIProvider(env.OPENAI_API_KEY),
  };
}

export async function summarizeName(
  input: unknown,
  dependencies?: SummaryDependencies,
): Promise<SummaryResult> {
  const parsed = summarizeRequestSchema.safeParse(input);

  if (!parsed.success) {
    throw new SummaryError('invalid_query', ERROR_MSG, 400);
  }

  const providers = dependencies ?? createDefaultDependencies();
  const { links, imageUrl } = await providers.search.search(parsed.data.topic);

  if (!links.length) {
    throw new SummaryError('no_results', ERROR_MSG, 404);
  }

  const summary = await providers.summary.summarize({
    query: parsed.data.topic,
    links,
  });

  return { summary, photoUrl: imageUrl };
}
