import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SummaryDependencies, SummaryProvider } from './types';
import { SummaryError } from '@/lib/errors';
import {
  createMockSearchProvider,
  createMockSummaryProvider,
} from './providers/mock';
import {
  resetSummaryCache,
  streamNameSummary,
  summarizeName,
} from './service';

async function collect(stream: AsyncIterable<string>): Promise<string> {
  let text = '';
  for await (const chunk of stream) text += chunk;
  return text;
}

function streamingProvider(chunks: string[]): SummaryProvider {
  return {
    stream() {
      return {
        textStream: (async function* () {
          for (const chunk of chunks) yield chunk;
        })(),
      };
    },
  };
}

function deps(overrides: Partial<SummaryDependencies> = {}): SummaryDependencies {
  return {
    search: createMockSearchProvider({
      links: ['https://example.com/ada'],
      imageUrl: 'https://example.com/ada.jpg',
    }),
    summary: createMockSummaryProvider('Ada was a mathematician.'),
    ...overrides,
  };
}

beforeEach(() => {
  resetSummaryCache();
});

describe('summarizeName', () => {
  it('returns the summary and photo url', async () => {
    const result = await summarizeName(
      { topic: 'Ada Lovelace' },
      deps({ summary: createMockSummaryProvider('Ada was a mathematician.') }),
    );

    expect(result).toEqual({
      summary: 'Ada was a mathematician.',
      photoUrl: 'https://example.com/ada.jpg',
    });
  });

  it('concatenates streamed chunks', async () => {
    const result = await summarizeName(
      { topic: 'Ada Lovelace' },
      deps({ summary: streamingProvider(['Ada ', 'was ', 'a mathematician.']) }),
    );

    expect(result.summary).toBe('Ada was a mathematician.');
  });

  it('passes the found links to the summary provider', async () => {
    const stream = vi.fn(() => ({
      textStream: (async function* () {
        yield 'Summary.';
      })(),
    }));
    const links = ['https://example.com/a', 'https://example.com/b'];

    await summarizeName(
      { topic: 'Ada Lovelace' },
      deps({ search: createMockSearchProvider({ links, imageUrl: null }), summary: { stream } }),
    );

    expect(stream).toHaveBeenCalledWith({
      query: 'Ada Lovelace',
      links,
    });
  });

  it('rejects an invalid query with a 400', async () => {
    await expect(
      summarizeName({ topic: 'Ada 123' }, deps()),
    ).rejects.toMatchObject({ status: 400, code: 'invalid_query' });
  });

  it('rejects when no links are found with a 404', async () => {
    await expect(
      summarizeName(
        { topic: 'Ada Lovelace' },
        deps({ search: createMockSearchProvider({ links: [], imageUrl: null }) }),
      ),
    ).rejects.toBeInstanceOf(SummaryError);
  });

  it('does not call the summary provider when no links are found', async () => {
    const stream = vi.fn();

    await expect(
      summarizeName(
        { topic: 'Ada Lovelace' },
        deps({
          search: createMockSearchProvider({ links: [], imageUrl: null }),
          summary: { stream },
        }),
      ),
    ).rejects.toMatchObject({ status: 404 });

    expect(stream).not.toHaveBeenCalled();
  });
});

describe('streamNameSummary', () => {
  it('streams chunks as they arrive', async () => {
    const { textStream } = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ summary: streamingProvider(['Ada ', 'was ', 'here.']) }),
    );

    expect(await collect(textStream)).toBe('Ada was here.');
  });

  it('caches completed summaries and serves repeats without searching', async () => {
    const search = vi.fn().mockResolvedValue({
      links: ['https://example.com/ada'],
      imageUrl: 'https://example.com/ada.jpg',
    });

    const first = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ search: { search }, summary: streamingProvider(['Cached.']) }),
    );
    expect(await collect(first.textStream)).toBe('Cached.');

    const second = await streamNameSummary(
      { topic: '  ada lovelace ' },
      deps({ search: { search } }),
    );

    expect(await collect(second.textStream)).toBe('Cached.');
    expect(second.photoUrl).toBe('https://example.com/ada.jpg');
    expect(search).toHaveBeenCalledTimes(1);
  });

  it('does not cache failed or empty streams', async () => {
    const search = vi.fn().mockResolvedValue({
      links: ['https://example.com/ada'],
      imageUrl: null,
    });

    const failed = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ search: { search }, summary: streamingProvider([]) }),
    );
    expect(await collect(failed.textStream)).toBe('');

    const retry = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ search: { search }, summary: streamingProvider(['Second try.']) }),
    );
    expect(await collect(retry.textStream)).toBe('Second try.');
    expect(search).toHaveBeenCalledTimes(2);
  });

  it('does not cache a stream that throws partway through', async () => {
    const search = vi.fn().mockResolvedValue({
      links: ['https://example.com/ada'],
      imageUrl: null,
    });
    const failing: SummaryProvider = {
      stream() {
        return {
          textStream: (async function* () {
            yield 'partial';
            throw new Error('model failed');
          })(),
        };
      },
    };

    const first = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ search: { search }, summary: failing }),
    );
    await expect(collect(first.textStream)).rejects.toThrow('model failed');

    const retry = await streamNameSummary(
      { topic: 'Ada Lovelace' },
      deps({ search: { search }, summary: streamingProvider(['Recovered.']) }),
    );
    expect(await collect(retry.textStream)).toBe('Recovered.');
    expect(search).toHaveBeenCalledTimes(2);
  });
});
