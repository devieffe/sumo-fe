import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SummaryError } from '@/lib/errors';
import { resetRateLimit } from '@/lib/rate-limit';

vi.mock('@/features/summary', () => ({
  streamNameSummary: vi.fn(),
}));

import { streamNameSummary } from '@/features/summary';
import { POST } from './route';

const mockStreamNameSummary = vi.mocked(streamNameSummary);

function summarizeRequest(body: unknown = { topic: 'Ada Lovelace' }) {
  return new NextRequest('http://localhost/api/summarize-person', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.10',
    },
    body: JSON.stringify(body),
  });
}

async function* chunks(...parts: string[]): AsyncIterable<string> {
  for (const part of parts) yield part;
}

beforeEach(() => {
  resetRateLimit();
  mockStreamNameSummary.mockReset();
});

describe('POST /api/summarize-person', () => {
  it('streams the summary and exposes the photo header', async () => {
    mockStreamNameSummary.mockResolvedValue({
      textStream: chunks('Ada ', 'Lovelace.'),
      photoUrl: 'https://example.com/ada.jpg',
    });

    const res = await POST(summarizeRequest());

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-sumo-photo')).toBe(
      encodeURIComponent('https://example.com/ada.jpg'),
    );
    await expect(res.text()).resolves.toBe('Ada Lovelace.');
  });

  it('omits the photo header when there is no photo', async () => {
    mockStreamNameSummary.mockResolvedValue({
      textStream: chunks('Summary.'),
      photoUrl: null,
    });

    const res = await POST(summarizeRequest());

    expect(res.headers.get('x-sumo-photo')).toBe('');
  });

  it('returns the original 429 message after 100 requests per IP', async () => {
    mockStreamNameSummary.mockResolvedValue({
      textStream: chunks('Summary.'),
      photoUrl: null,
    });

    for (let i = 0; i < 100; i++) {
      const ok = await POST(summarizeRequest());
      expect(ok.status).toBe(200);
    }

    const limited = await POST(summarizeRequest());

    expect(limited.status).toBe(429);
    await expect(limited.json()).resolves.toEqual({
      error: 'Rate limit exceeded. Try again in 2 hours.',
    });
  });

  it('maps typed summary errors to their status', async () => {
    mockStreamNameSummary.mockRejectedValue(
      new SummaryError('no_results', 'No results.', 404),
    );

    const res = await POST(summarizeRequest());

    expect(res.status).toBe(404);
    await expect(res.json()).resolves.toEqual({ error: 'No results.' });
  });

  it('hides unexpected errors behind the same message', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mockStreamNameSummary.mockRejectedValue(new Error('secret detail'));

    const res = await POST(summarizeRequest());

    expect(res.status).toBe(500);
    await expect(res.json()).resolves.toEqual({ error: 'No results.' });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('returns a 500 for malformed JSON, preserving previous behaviour', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const res = await POST(
      new NextRequest('http://localhost/api/summarize-person', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': '203.0.113.11',
        },
        body: '{not-json',
      }),
    );

    expect(res.status).toBe(500);
    await expect(res.json()).resolves.toEqual({ error: 'No results.' });
    consoleError.mockRestore();
  });
});
