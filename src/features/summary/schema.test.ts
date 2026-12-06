import { describe, expect, it } from 'vitest';
import { summarizeRequestSchema } from './schema';

describe('summarizeRequestSchema', () => {
  it('accepts a plain latin name', () => {
    expect(summarizeRequestSchema.parse({ topic: 'Ada Lovelace' })).toEqual({
      topic: 'Ada Lovelace',
    });
  });

  it('accepts non-latin scripts', () => {
    for (const topic of ['Иван Петров', '李小龙', 'محمد', 'Ελένη', '김민준']) {
      expect(summarizeRequestSchema.safeParse({ topic }).success).toBe(true);
    }
  });

  it('accepts diacritics and combining marks', () => {
    for (const topic of ['Zoë Kravitz', 'José Núñez', 'Đuro Đaković']) {
      expect(summarizeRequestSchema.safeParse({ topic }).success).toBe(true);
    }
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

  it('rejects digits and symbols', () => {
    expect(summarizeRequestSchema.safeParse({ topic: 'Ada 123' }).success).toBe(
      false,
    );
    expect(summarizeRequestSchema.safeParse({ topic: 'Ada <3' }).success).toBe(
      false,
    );
  });

  it('rejects names longer than 60 characters', () => {
    expect(
      summarizeRequestSchema.safeParse({ topic: 'a'.repeat(61) }).success,
    ).toBe(false);
  });

  it('rejects a missing topic', () => {
    expect(summarizeRequestSchema.safeParse({}).success).toBe(false);
    expect(summarizeRequestSchema.safeParse(null).success).toBe(false);
  });
});
