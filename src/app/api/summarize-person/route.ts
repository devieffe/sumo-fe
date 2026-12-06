import type { NextRequest } from 'next/server';
import { summarizeName } from '@/features/summary';
import { SummaryError } from '@/lib/errors';
import { checkRateLimit } from '@/lib/rate-limit';

const ERROR_MSG = 'No results.';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const limit = checkRateLimit(ip);

  if (!limit.allowed) {
    return Response.json({ error: limit.message }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = await summarizeName(body);

    return Response.json(result);
  } catch (err) {
    if (err instanceof SummaryError) {
      return Response.json({ error: err.message }, { status: err.status });
    }

    console.error(err);
    return Response.json({ error: ERROR_MSG }, { status: 500 });
  }
}
