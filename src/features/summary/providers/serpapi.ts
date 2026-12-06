import { SummaryError } from '@/lib/errors';
import type { SearchOutcome, SearchProvider } from '../types';

interface SerpApiResponse {
  organic_results?: { link: string }[];
  images_results?: { original?: string; thumbnail?: string }[];
}

const OG_IMAGE = /<meta property=["']og:image["'] content=["'](.*?)["']/i;

async function fetchOgImage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    const html = await res.text();
    const match = html.match(OG_IMAGE);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

async function getFirstImage(
  searchData: SerpApiResponse,
  firstLink?: string,
): Promise<string | null> {
  if (searchData.images_results?.length) {
    for (const img of searchData.images_results.slice(0, 5)) {
      const url = img.original || img.thumbnail;
      if (url) return url;
    }
  }

  if (firstLink) {
    const fallback = await fetchOgImage(firstLink);
    if (fallback) return fallback;
  }

  return null;
}

export function createSerpApiProvider(apiKey: string): SearchProvider {
  return {
    async search(query: string): Promise<SearchOutcome> {
      const res = await fetch(
        `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&num=25&ijn=0&api_key=${apiKey}`,
      );

      if (!res.ok) {
        throw new SummaryError('search_failed', 'No results.', 502);
      }

      const searchData = (await res.json()) as SerpApiResponse;
      const links = (searchData.organic_results ?? [])
        .slice(0, 15)
        .map((result) => result.link)
        .filter(Boolean);

      if (!links.length) {
        throw new SummaryError('no_results', 'No results.', 404);
      }

      const imageUrl = await getFirstImage(searchData, links[0]);

      return { links, imageUrl };
    },
  };
}
