import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_MODEL,
  buildPrompt,
  createOpenAIProvider,
  type GenerateStream,
} from './openai';

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.OPENAI_MODEL;
});

describe('buildPrompt', () => {
  it('includes every link and asks for English', () => {
    const prompt = buildPrompt([
      'https://example.com/a',
      'https://example.com/b',
    ]);

    expect(prompt).toContain('https://example.com/a');
    expect(prompt).toContain('https://example.com/b');
    expect(prompt.toLowerCase()).toContain('english');
    expect(prompt).toContain('150-200 words');
  });
});

describe('createOpenAIProvider', () => {
  it('passes the model, system prompt and built prompt to the generator', async () => {
    const generate = vi.fn<GenerateStream>(() => ({
      textStream: (async function* () {
        yield 'A summary.';
      })(),
    }));

    const provider = createOpenAIProvider('test-key', 'test-model', generate);
    const { textStream } = await provider.stream({
      query: 'Ada Lovelace',
      links: ['https://example.com/a'],
    });

    let text = '';
    for await (const chunk of textStream) text += chunk;

    expect(text).toBe('A summary.');
    expect(generate).toHaveBeenCalledWith({
      apiKey: 'test-key',
      model: 'test-model',
      system: expect.stringContaining('English'),
      prompt: expect.stringContaining('https://example.com/a'),
    });
  });

  it('uses OPENAI_MODEL when provided', async () => {
    process.env.OPENAI_MODEL = 'custom-model';
    const generate = vi.fn<GenerateStream>(() => ({
      textStream: (async function* () {})(),
    }));

    await createOpenAIProvider('test-key', undefined, generate).stream({
      query: 'Ada Lovelace',
      links: ['https://example.com/a'],
    });

    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'custom-model' }),
    );
  });

  it('falls back to the default model', async () => {
    const generate = vi.fn<GenerateStream>(() => ({
      textStream: (async function* () {})(),
    }));

    await createOpenAIProvider('test-key', undefined, generate).stream({
      query: 'Ada Lovelace',
      links: ['https://example.com/a'],
    });

    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({ model: DEFAULT_MODEL }),
    );
  });
});
