import { describe, expect, it } from 'vitest';
import { getEnv } from './env';

const validEnv = {
  SERPAPI_API_KEY: 'serp-key',
  OPENAI_API_KEY: 'openai-key',
};

describe('getEnv', () => {
  it('returns the parsed keys', () => {
    expect(getEnv(validEnv)).toEqual({
      SERPAPI_API_KEY: 'serp-key',
      OPENAI_API_KEY: 'openai-key',
    });
  });

  it('throws when a key is missing', () => {
    expect(() => getEnv({ SERPAPI_API_KEY: 'serp-key' })).toThrowError(
      /OPENAI_API_KEY/,
    );
  });

  it('throws when a key is empty', () => {
    expect(() => getEnv({ ...validEnv, SERPAPI_API_KEY: '' })).toThrowError(
      /SERPAPI_API_KEY/,
    );
  });
});
