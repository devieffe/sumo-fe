'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

interface ErrorResponse {
  error?: string;
}

export default function PersonSummary() {
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleSearch = useCallback(async (raw: string) => {
    const query = raw.trim();
    if (!query) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setSummary('');
    setPhotoUrl(null);
    setPhotoBroken(false);

    try {
      const res = await fetch('/api/summarize-person', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: query }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as ErrorResponse | null;
        setSummary(`Error: ${data?.error ?? 'Something went wrong.'}`);
        return;
      }

      const photo = res.headers.get('x-sumo-photo');
      setPhotoUrl(photo ? decodeURIComponent(photo) : null);

      if (!res.body) {
        setSummary('Error: empty response.');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = '';

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (controller.signal.aborted) return;

        text += decoder.decode(value, { stream: true });
        setSummary(text);
      }

      text += decoder.decode();
      setSummary(text);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setSummary('Error contacting backend.');
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void handleSearch(topic);
    },
    [handleSearch, topic],
  );

  return (
    <div className="summ">
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="Enter a name (e.g., Ada Lovelace)"
          aria-label="Person name"
          autoComplete="off"
          spellCheck={false}
          maxLength={60}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !topic.trim()}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {summary && (
        <div className="info-container" aria-live="polite">
          {photoUrl && !photoBroken && (
            <figure>
              <Image
                src={photoUrl}
                alt="Photo"
                width={640}
                height={800}
                unoptimized
                onError={() => setPhotoBroken(true)}
              />
            </figure>
          )}
          <div className="whitespace-pre-wrap">{summary}</div>
        </div>
      )}
    </div>
  );
}
