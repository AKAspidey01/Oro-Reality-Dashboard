/** Error body returned by the API for every non-2xx response (see docs/api-contract.md). */
export interface ApiErrorBody {
  message: string;
  code?: string;
  /** Field-level validation messages keyed by request field name. */
  fieldErrors?: Record<string, string>;
}
