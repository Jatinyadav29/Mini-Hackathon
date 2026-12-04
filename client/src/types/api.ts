/** Success body of every API endpoint (server/src/lib/api.ts). */
export interface ApiSuccess<T, M = Record<string, unknown>> {
  data: T;
  meta?: M;
}

/** Error body of every API endpoint. `stack` is only sent outside production. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
    stack?: string;
  };
}
