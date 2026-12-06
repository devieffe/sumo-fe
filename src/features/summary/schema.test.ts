import { describe, expect, it } from 'vitest';
import { summarizeRequestSchema } from './schema';

describe('summarizeRequestSchema', () => {
  it('accepts a plain latin name', () => {
    expect(summarizeRequestSchema.parse({ topic: 'Ada Lovelace' })).toEqual({
      topic: 'Ada Lovelace',
    });
  });

  it('accepts apostrophes, hyphens and dots', () => {
    expect(
      summarizeRequestSchema.parse({ topic: "O'Brien-Smith Jr." }),
    ).toEqual({ topic: "O'Brien-Smith Jr." });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(summarizeRequestSchema.safeParse({ topic: '   ' }).success).toBe(
      false,
    );
    expect(summarizeRequestSchema.safeParse({ topic: '' }).success).toBe(false);
  });

  it('rejects non-latin scripts and digits (current behavior)', () => {
    expect(summarizeRequestSchema.safeParse({ topic: 'Иван' }).success).toBe(
      false,
    );
    expect(summarizeRequestSchema.safeParse({ topic: 'Ada 123' }).success).toBe(
      false,
    );
  });

  it('rejects a missing topic', () => {
    expect(summarizeRequestSchema.safeParse({}).success).toBe(false);
    expect(summarizeRequestSchema.safeParse(null).success).toBe(false);
  });
});
