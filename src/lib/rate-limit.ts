export const MAX_REQUESTS = 100;
export const WINDOW_MS = 2 * 60 * 60 * 1000;
export const RATE_LIMIT_MESSAGE = 'Rate limit exceeded. Try again in 2 hours.';

interface Entry {
  count: number;
  timestamp: number;
}

const ipRequests = new Map<string, Entry>();

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; message: string };

export function checkRateLimit(
  ip: string,
  now: number = Date.now(),
): RateLimitResult {
  const existing = ipRequests.get(ip);

  if (existing) {
    if (now - existing.timestamp < WINDOW_MS && existing.count >= MAX_REQUESTS) {
      return { allowed: false, message: RATE_LIMIT_MESSAGE };
    }
    existing.count++;
    ipRequests.set(ip, existing);
  } else {
    ipRequests.set(ip, { count: 1, timestamp: now });
  }

  return { allowed: true };
}

/** Test-only helper: clears the in-memory counters. */
export function resetRateLimit(): void {
  ipRequests.clear();
}
