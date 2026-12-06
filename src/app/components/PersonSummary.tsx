'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

interface ErrorResponse {
  error?: string;
}

const SUGGESTIONS = ['Ada Lovelace', 'Nikola Tesla', 'Frida Kahlo', '李小龙'];

export default function PersonSummary() {
  const [topic, setTopic] = useState('');
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const [summary, setSummary] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const runSearch = useCallback(async (raw: string) => {
    const query = raw.trim();
    if (!query) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResolvedName(query);
    setLoading(true);
    setSummary('');
    setPhotoUrl(null);
    setPhotoBroken(false);
    setError(null);

    try {
      const res = await fetch('/api/summarize-person', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: query }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as ErrorResponse | null;
        setError(data?.error ?? 'Something went wrong. Try again.');
        return;
      }

      const photo = res.headers.get('x-sumo-photo');
      setPhotoUrl(photo ? decodeURIComponent(photo) : null);

      if (!res.body) {
        setError('The service returned an empty response.');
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
      setError('Could not reach the service. Try again in a moment.');
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void runSearch(topic);
    },
    [runSearch, topic],
  );

  const handleSuggestion = useCallback(
    (name: string) => {
      setTopic(name);
      void runSearch(name);
    },
    [runSearch],
  );

  const wordCount = summary
    ? summary.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const showResult =
    resolvedName !== null && !error && (loading || summary.length > 0);

  return (
    <section aria-labelledby="search-heading">
      <h2 id="search-heading" className="sr-only">
        Search for a person
      </h2>

      <form onSubmit={handleSubmit} aria-busy={loading}>
        <div className="panel">
          <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[10px] tracking-[0.22em] text-dim sm:px-4">
            <span>
              INPUT <span className="text-line-strong">{'//'}</span> QUERY
            </span>
            <span className={loading ? 'text-acid' : undefined}>
              {loading ? 'PROCESSING' : 'READY'}
            </span>
          </div>

          <div className="flex items-stretch gap-2 p-2 sm:gap-3 sm:p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 bg-ink-soft px-3 sm:px-4">
              <span
                aria-hidden
                className="select-none font-mono text-sm text-acid"
              >
                &gt;
              </span>
              <label htmlFor="name" className="sr-only">
                Person name
              </label>
              <input
                ref={inputRef}
                id="name"
                name="name"
                type="text"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Type a name, e.g. Ada Lovelace"
                autoComplete="off"
                autoCapitalize="words"
                spellCheck={false}
                maxLength={60}
                disabled={loading}
                className="h-12 w-full min-w-0 bg-transparent font-mono text-sm text-fg placeholder:text-dim focus-visible:outline-offset-4 disabled:opacity-60"
              />
              <span className="hidden shrink-0 font-mono text-[10px] tabular-nums text-dim sm:inline">
                {topic.length.toString().padStart(2, '0')}/60
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="group flex shrink-0 items-center gap-2 bg-acid px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-acid/90 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:bg-line disabled:text-dim sm:px-6"
            >
              {loading ? (
                <>
                  <span
                    aria-hidden
                    className="h-3 w-3 animate-spin rounded-full border-2 border-ink/30 border-t-ink"
                  />
                  <span className="hidden sm:inline">Streaming</span>
                </>
              ) : (
                <>
                  Resolve
                  <kbd
                    aria-hidden
                    className="hidden border border-ink/20 px-1 py-0.5 text-[9px] font-medium sm:inline"
                  >
                    ↵
                  </kbd>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] tracking-[0.14em] text-dim">
        <span>TRY</span>
        {SUGGESTIONS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => handleSuggestion(name)}
            disabled={loading}
            className="border border-line px-2.5 py-1 text-muted transition-colors hover:border-acid/50 hover:text-acid disabled:cursor-not-allowed disabled:opacity-50"
          >
            {name}
          </button>
        ))}
      </div>

      <p className="mt-4 font-mono text-[10px] tracking-[0.1em] text-dim">
        100 LOOKUPS / 2H / IP · RESULTS CACHED FOR 24H · ENGLISH OUTPUT
      </p>

      <p role="status" aria-live="polite" className="sr-only">
        {loading
          ? `Streaming profile for ${resolvedName ?? 'the requested name'}.`
          : resolvedName && summary
            ? 'Profile complete.'
            : ''}
      </p>

      {error && (
        <div
          role="alert"
          className="panel mt-8 border-danger/40 bg-danger/[0.04] p-4 sm:p-5"
        >
          <p className="font-mono text-[10px] tracking-[0.22em] text-danger">
            REQUEST FAILED
          </p>
          <p className="mt-2 text-sm leading-relaxed text-fg">{error}</p>
          <button
            type="button"
            onClick={() => {
              inputRef.current?.focus();
              inputRef.current?.select();
            }}
            className="mt-4 font-mono text-[10px] tracking-[0.16em] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-acid"
          >
            ADJUST QUERY
          </button>
        </div>
      )}

      {showResult && (
        <article
          className="panel mt-8 overflow-hidden"
          aria-busy={loading}
          aria-label={`Profile for ${resolvedName}`}
        >
          <header className="flex items-end justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.22em] text-dim">
                PROFILE <span className="text-line-strong">{'//'}</span>{' '}
                {loading ? 'STREAMING' : 'COMPLETE'}
              </p>
              <h3 className="mt-1 truncate text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                {resolvedName}
              </h3>
            </div>
            <span className="shrink-0 font-mono text-[10px] tabular-nums tracking-[0.16em] text-muted">
              {loading ? 'LIVE' : `${wordCount} WORDS`}
            </span>
          </header>

          {loading && <div aria-hidden className="scan-bar" />}

          <div className="flex flex-col gap-5 p-4 sm:flex-row sm:gap-7 sm:p-6">
            {photoUrl && !photoBroken && (
              <figure className="relative mx-auto aspect-[4/5] w-32 shrink-0 overflow-hidden border border-line bg-panel-2 sm:mx-0 sm:w-44">
                <Image
                  src={photoUrl}
                  alt={`Portrait of ${resolvedName}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 128px, 176px"
                  className="object-cover grayscale-[35%] transition duration-500 hover:grayscale-0"
                  onError={() => setPhotoBroken(true)}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent"
                />
              </figure>
            )}

            <div className="min-w-0 flex-1">
              {loading && !summary ? (
                <div aria-hidden className="space-y-3 pt-1">
                  <div className="skeleton w-[92%]" />
                  <div className="skeleton w-[86%]" />
                  <div className="skeleton w-[88%]" />
                  <div className="skeleton w-[64%]" />
                  <p className="pt-2 font-mono text-[10px] tracking-[0.2em] text-acid">
                    RESOLVING SOURCES
                    <span className="caret" />
                  </p>
                </div>
              ) : (
                <p className="summary-body whitespace-pre-wrap">
                  {summary}
                  {loading && <span aria-hidden className="caret" />}
                </p>
              )}
            </div>
          </div>
        </article>
      )}

      {!resolvedName && !error && (
        <div className="panel mt-8 p-5 sm:p-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-dim">
            AWAITING INPUT
          </p>
          <div className="mt-4 grid gap-4 font-mono text-[11px] leading-relaxed text-muted sm:grid-cols-3">
            <p>
              <span className="text-acid">01</span> — TYPE A FULL NAME
            </p>
            <p>
              <span className="text-acid">02</span> — SEARCH PUBLIC SOURCES
            </p>
            <p>
              <span className="text-acid">03</span> — STREAM THE PROFILE
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
