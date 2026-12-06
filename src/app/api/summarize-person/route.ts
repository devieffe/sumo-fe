import type { NextRequest } from 'next/server';
import { streamNameSummary } from '@/features/summary';
import { SummaryError } from '@/lib/errors';
import { checkRateLimit } from '@/lib/rate-limit';

const ERROR_MSG = 'No results.';

function streamResponse(
  textStream: AsyncIterable<string>,
  photoUrl: string | null,
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of textStream) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        console.error(err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'x-sumo-photo': photoUrl ? encodeURIComponent(photoUrl) : '',
    },
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const limit = checkRateLimit(ip);

  if (!limit.allowed) {
    return Response.json({ error: limit.message }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { textStream, photoUrl } = await streamNameSummary(body);

    return streamResponse(textStream, photoUrl);
  } catch (err) {
    if (err instanceof SummaryError) {
      return Response.json({ error: err.message }, { status: err.status });
    }

    console.error(err);
    return Response.json({ error: ERROR_MSG }, { status: 500 });
  }
}
