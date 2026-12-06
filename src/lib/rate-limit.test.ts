import { beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_REQUESTS,
  RATE_LIMIT_MESSAGE,
  WINDOW_MS,
  checkRateLimit,
  resetRateLimit,
} from './rate-limit';

describe('checkRateLimit', () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it('allows up to MAX_REQUESTS within the window', () => {
    const now = 1_000_000;

    for (let i = 0; i < MAX_REQUESTS; i++) {
      expect(checkRateLimit('203.0.113.1', now).allowed).toBe(true);
    }

    expect(checkRateLimit('203.0.113.1', now)).toEqual({
      allowed: false,
      message: RATE_LIMIT_MESSAGE,
    });
  });

  it('keeps separate counters per IP', () => {
    const now = 1_000_000;

    for (let i = 0; i < MAX_REQUESTS; i++) {
      checkRateLimit('203.0.113.1', now);
    }

    expect(checkRateLimit('203.0.113.1', now).allowed).toBe(false);
    expect(checkRateLimit('203.0.113.2', now).allowed).toBe(true);
  });

  it('allows requests again once the window has elapsed', () => {
    const now = 1_000_000;

    for (let i = 0; i < MAX_REQUESTS; i++) {
      checkRateLimit('203.0.113.3', now);
    }

    expect(checkRateLimit('203.0.113.3', now).allowed).toBe(false);
    expect(checkRateLimit('203.0.113.3', now + WINDOW_MS + 1).allowed).toBe(true);
  });
});
