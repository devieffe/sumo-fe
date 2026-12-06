export interface SearchOutcome {
  links: string[];
  imageUrl: string | null;
}

export interface SearchProvider {
  search(query: string): Promise<SearchOutcome>;
}

export interface SummaryStream {
  textStream: AsyncIterable<string>;
}

export interface SummaryProvider {
  stream(input: {
    query: string;
    links: string[];
  }): SummaryStream | Promise<SummaryStream>;
}

export interface SummaryResult {
  summary: string;
  photoUrl: string | null;
}

export interface SummaryDependencies {
  search: SearchProvider;
  summary: SummaryProvider;
}
