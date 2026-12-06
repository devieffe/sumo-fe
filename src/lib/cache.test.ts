import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTtlCache } from './cache';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createTtlCache', () => {
  it('stores and returns values within the ttl', () => {
    const cache = createTtlCache<string>();

    cache.set('ada', 'Ada Lovelace', 1000);

    expect(cache.get('ada')).toBe('Ada Lovelace');
  });

  it('expires entries after the ttl', () => {
    const cache = createTtlCache<string>();

    cache.set('ada', 'Ada Lovelace', 1000);
    vi.advanceTimersByTime(1001);

    expect(cache.get('ada')).toBeUndefined();
    expect(cache.size()).toBe(0);
  });

  it('evicts the least recently used entry when full', () => {
    const cache = createTtlCache<string>(2);

    cache.set('a', 'A', 1000);
    cache.set('b', 'B', 1000);
    cache.get('a');
    cache.set('c', 'C', 1000);

    expect(cache.get('a')).toBe('A');
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('c')).toBe('C');
  });

  it('clears all entries', () => {
    const cache = createTtlCache<string>();

    cache.set('a', 'A', 1000);
    cache.clear();

    expect(cache.get('a')).toBeUndefined();
    expect(cache.size()).toBe(0);
  });
});
