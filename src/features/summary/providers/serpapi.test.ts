import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSerpApiProvider } from './serpapi';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('createSerpApiProvider', () => {
  it('returns links and the first image', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        organic_results: [
          { link: 'https://example.com/a' },
          { link: 'https://example.com/b' },
        ],
        images_results: [{ thumbnail: 'https://example.com/thumb.jpg' }],
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await createSerpApiProvider('test-key').search('Ada Lovelace');

    expect(result).toEqual({
      links: ['https://example.com/a', 'https://example.com/b'],
      imageUrl: 'https://example.com/thumb.jpg',
    });
    expect(fetchMock.mock.calls[0][0]).toContain('q=Ada%20Lovelace');
    expect(fetchMock.mock.calls[0][0]).toContain('api_key=test-key');
  });

  it('falls back to the og:image of the first link', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ organic_results: [{ link: 'https://example.com/a' }] }),
      )
      .mockResolvedValueOnce(
        new Response(
          '<html><head><meta property="og:image" content="https://example.com/og.jpg" /></head></html>',
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    const result = await createSerpApiProvider('test-key').search('Ada Lovelace');

    expect(result.imageUrl).toBe('https://example.com/og.jpg');
  });

  it('maps a failed search to a 502', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)));

    await expect(
      createSerpApiProvider('test-key').search('Ada Lovelace'),
    ).rejects.toMatchObject({ status: 502, code: 'search_failed' });
  });

  it('maps an empty result set to a 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ organic_results: [] })),
    );

    await expect(
      createSerpApiProvider('test-key').search('Ada Lovelace'),
    ).rejects.toMatchObject({ status: 404, code: 'no_results' });
  });
});
