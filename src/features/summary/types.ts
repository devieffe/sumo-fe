export interface SearchOutcome {
  links: string[];
  imageUrl: string | null;
}

export interface SearchProvider {
  search(query: string): Promise<SearchOutcome>;
}

export interface SummaryProvider {
  summarize(input: { query: string; links: string[] }): Promise<string>;
}

export interface SummaryResult {
  summary: string;
  photoUrl: string | null;
}

export interface SummaryDependencies {
  search: SearchProvider;
  summary: SummaryProvider;
}
