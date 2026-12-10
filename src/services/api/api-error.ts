import { isAxiosError } from 'axios';

import type { ApiErrorBody } from '@/types/api';

const HTTP_UNAUTHORIZED = 401;

/**
 * Normalised error shape for every failed HTTP request, so UI and query logic never depend on
 * Axios internals. Mirrors the API error body documented in docs/api-contract.md.
 */
export class ApiError extends Error {
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly fieldErrors: Record<string, string> | undefined;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      fieldErrors?: Record<string, string>;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
  }

  get isNetworkError(): boolean {
    return this.status === undefined;
  }

  get isUnauthorized(): boolean {
    return this.status === HTTP_UNAUTHORIZED;
  }

  get isClientError(): boolean {
    return this.status !== undefined && this.status >= 400 && this.status < 500;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const readErrorBody = (payload: unknown): Partial<ApiErrorBody> => {
  if (!isRecord(payload)) return {};

  const body: Partial<ApiErrorBody> = {};
  if (typeof payload.message === 'string' && payload.message.length > 0) {
    body.message = payload.message;
  }
  if (typeof payload.code === 'string') body.code = payload.code;
  if (isRecord(payload.fieldErrors)) {
    body.fieldErrors = Object.fromEntries(
      Object.entries(payload.fieldErrors).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
  }
  return body;
};

const NETWORK_ERROR_MESSAGE = 'Could not reach the server. Check your connection and try again.';

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(NETWORK_ERROR_MESSAGE, { code: error.code, cause: error });
    }
    const body = readErrorBody(error.response.data);
    return new ApiError(body.message ?? 'The request failed. Please try again.', {
      status: error.response.status,
      code: body.code ?? error.code,
      fieldErrors: body.fieldErrors,
      cause: error,
    });
  }

  if (error instanceof Error) return new ApiError(error.message, { cause: error });

  return new ApiError('An unexpected error occurred.');
};

/** User-facing message for any thrown value. */
export const getErrorMessage = (error: unknown): string => toApiError(error).message;
