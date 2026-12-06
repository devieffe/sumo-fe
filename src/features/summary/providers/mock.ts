import type {
  SearchOutcome,
  SearchProvider,
  SummaryProvider,
} from '../types';

export function createMockSearchProvider(
  outcome: SearchOutcome = {
    links: ['https://example.com/person'],
    imageUrl: 'https://example.com/person.jpg',
  },
): SearchProvider {
  return {
    async search(): Promise<SearchOutcome> {
      return outcome;
    },
  };
}

export function createMockSummaryProvider(
  summary = 'Mock summary.',
): SummaryProvider {
  return {
    async summarize(): Promise<string> {
      return summary;
    },
  };
}
