import { createTtlCache } from '@/lib/cache';
import { getEnv } from '@/lib/env';
import { SummaryError } from '@/lib/errors';
import { createOpenAIProvider } from './providers/openai';
import { createSerpApiProvider } from './providers/serpapi';
import { summarizeRequestSchema } from './schema';
import type {
  SummaryDependencies,
  SummaryResult,
} from './types';

const ERROR_MSG = 'No results.';
const SUMMARY_TTL_MS = 24 * 60 * 60 * 1000;

interface CachedSummary {
  summary: string;
  photoUrl: string | null;
}

const summaryCache = createTtlCache<CachedSummary>(200);

/** Test-only helper: clears the in-memory summary cache. */
export function resetSummaryCache(): void {
  summaryCache.clear();
}

function cacheKey(topic: string): string {
  return topic.trim().toLowerCase().replace(/\s+/g, ' ');
}

async function* singleChunk(text: string): AsyncIterable<string> {
  yield text;
}

async function* cacheOnComplete(
  source: AsyncIterable<string>,
  key: string,
  photoUrl: string | null,
): AsyncIterable<string> {
  let complete = '';

  for await (const chunk of source) {
    complete += chunk;
    yield chunk;
  }

  if (complete.trim()) {
    summaryCache.set(key, { summary: complete, photoUrl }, SUMMARY_TTL_MS);
  }
}

function createDefaultDependencies(): SummaryDependencies {
  const env = getEnv();

  return {
    search: createSerpApiProvider(env.SERPAPI_API_KEY),
    summary: createOpenAIProvider(
      env.OPENAI_API_KEY,
      env.OPENAI_MODEL ?? undefined,
    ),
  };
}

export interface SummaryStreamResult {
  textStream: AsyncIterable<string>;
  photoUrl: string | null;
}

export async function streamNameSummary(
  input: unknown,
  dependencies?: SummaryDependencies,
): Promise<SummaryStreamResult> {
  const parsed = summarizeRequestSchema.safeParse(input);

  if (!parsed.success) {
    throw new SummaryError('invalid_query', ERROR_MSG, 400);
  }

  const topic = parsed.data.topic;
  const key = cacheKey(topic);
  const cached = summaryCache.get(key);

  if (cached) {
    return {
      textStream: singleChunk(cached.summary),
      photoUrl: cached.photoUrl,
    };
  }

  const providers = dependencies ?? createDefaultDependencies();
  const { links, imageUrl } = await providers.search.search(topic);

  if (!links.length) {
    throw new SummaryError('no_results', ERROR_MSG, 404);
  }

  const { textStream } = await providers.summary.stream({
    query: topic,
    links,
  });

  return {
    textStream: cacheOnComplete(textStream, key, imageUrl),
    photoUrl: imageUrl,
  };
}

export async function summarizeName(
  input: unknown,
  dependencies?: SummaryDependencies,
): Promise<SummaryResult> {
  const { textStream, photoUrl } = await streamNameSummary(input, dependencies);
  let summary = '';

  for await (const chunk of textStream) {
    summary += chunk;
  }

  return { summary, photoUrl };
}
