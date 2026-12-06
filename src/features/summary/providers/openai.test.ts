import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MODEL, createOpenAIProvider } from './openai';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function completionResponse(content: string): Response {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

describe('createOpenAIProvider', () => {
  it('returns the generated summary', async () => {
    const fetchMock = vi.fn().mockResolvedValue(completionResponse('A summary.'));
    vi.stubGlobal('fetch', fetchMock);

    const summary = await createOpenAIProvider('test-key').summarize({
      query: 'Ada Lovelace',
      links: ['https://example.com/a'],
    });

    expect(summary).toBe('A summary.');
  });

  it('sends the expected model, prompt and auth header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(completionResponse('A summary.'));
    vi.stubGlobal('fetch', fetchMock);

    await createOpenAIProvider('test-key').summarize({
      query: 'Ada Lovelace',
      links: ['https://example.com/a', 'https://example.com/b'],
    });

    const [url, init] = fetchMock.mock.calls[0];
    const body = JSON.parse(init.body);

    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test-key');
    expect(body.model).toBe(DEFAULT_MODEL);
    expect(body.temperature).toBe(0.7);
    expect(body.messages[1].content).toContain('https://example.com/a');
    expect(body.messages[1].content).toContain('https://example.com/b');
  });

  it('falls back to a default message when the content is empty', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(completionResponse('')));

    const summary = await createOpenAIProvider('test-key').summarize({
      query: 'Ada Lovelace',
      links: ['https://example.com/a'],
    });

    expect(summary).toBe('No summary available.');
  });
});
