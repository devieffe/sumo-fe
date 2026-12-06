export type SummaryErrorCode =
  | 'invalid_query'
  | 'no_results'
  | 'search_failed'
  | 'internal';

export class SummaryError extends Error {
  readonly code: SummaryErrorCode;
  readonly status: number;

  constructor(code: SummaryErrorCode, message: string, status: number) {
    super(message);
    this.name = 'SummaryError';
    this.code = code;
    this.status = status;
  }
}
