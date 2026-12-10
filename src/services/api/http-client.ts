import axios from 'axios';

import { env } from '@/config/env';

import { toApiError } from './api-error';

/**
 * The single Axios instance for backend calls. Not used yet: the app is frontend-only for now
 * and feature API modules read from local storage (services/local). When the backend is ready,
 * those modules switch to this client and nothing else in the app changes.
 */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

// Every failure reaches the UI as an ApiError with a readable message.
httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
