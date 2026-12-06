'use client';

import { useCallback, useState } from 'react';

interface ErrorResponse {
  error?: string;
}

export default function PersonSummary() {
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async () => {
    const query = topic.trim();
    if (!query) return;

    setLoading(true);
    setSummary('');
    setPhotoUrl(null);

    try {
      const res = await fetch('/api/summarize-person', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: query }),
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

        text += decoder.decode(value, { stream: true });
        setSummary(text);
      }

      text += decoder.decode();
      setSummary(text);
    } catch {
      setSummary('Error contacting backend.');
    } finally {
      setLoading(false);
    }
  }, [topic]);

  return (
    <div className="summ">
      <div className="search-form">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter a name (e.g., Ada Lovelace)"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          maxLength={60}
        />
        <button
          onClick={handleSearch}
          disabled={loading || !topic.trim()}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {summary && (
        <div className="info-container">
          {photoUrl && (
            <figure>
              <img src={photoUrl} alt="Photo" />
            </figure>
          )}
          <div className="whitespace-pre-wrap">{summary}</div>
        </div>
      )}
    </div>
  );
}
