import { describe, expect, it, vi } from 'vitest';
import { SummaryError } from '@/lib/errors';
import {
  createMockSearchProvider,
  createMockSummaryProvider,
} from './providers/mock';
import { summarizeName } from './service';

describe('summarizeName', () => {
  it('returns the summary and photo url', async () => {
    const result = await summarizeName(
      { topic: 'Ada Lovelace' },
      {
        search: createMockSearchProvider({
          links: ['https://example.com/ada'],
          imageUrl: 'https://example.com/ada.jpg',
        }),
        summary: createMockSummaryProvider('Ada was a mathematician.'),
      },
    );

    expect(result).toEqual({
      summary: 'Ada was a mathematician.',
      photoUrl: 'https://example.com/ada.jpg',
    });
  });

  it('passes the found links to the summary provider', async () => {
    const summarize = vi.fn().mockResolvedValue('Summary.');
    const links = ['https://example.com/a', 'https://example.com/b'];

    await summarizeName(
      { topic: 'Ada Lovelace' },
      {
        search: createMockSearchProvider({ links, imageUrl: null }),
        summary: { summarize },
      },
    );

    expect(summarize).toHaveBeenCalledWith({
      query: 'Ada Lovelace',
      links,
    });
  });

  it('rejects an invalid query with a 400', async () => {
    await expect(
      summarizeName(
        { topic: 'Ada 123' },
        {
          search: createMockSearchProvider(),
          summary: createMockSummaryProvider(),
        },
      ),
    ).rejects.toMatchObject({ status: 400, code: 'invalid_query' });
  });

  it('rejects when no links are found with a 404', async () => {
    await expect(
      summarizeName(
        { topic: 'Ada Lovelace' },
        {
          search: createMockSearchProvider({ links: [], imageUrl: null }),
          summary: createMockSummaryProvider(),
        },
      ),
    ).rejects.toBeInstanceOf(SummaryError);
  });

  it('does not call the summary provider when no links are found', async () => {
    const summarize = vi.fn();

    await expect(
      summarizeName(
        { topic: 'Ada Lovelace' },
        {
          search: createMockSearchProvider({ links: [], imageUrl: null }),
          summary: { summarize },
        },
      ),
    ).rejects.toMatchObject({ status: 404 });

    expect(summarize).not.toHaveBeenCalled();
  });
});
