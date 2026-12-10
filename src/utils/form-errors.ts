import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { ApiError } from '@/services/api/api-error';

/**
 * Maps API field errors onto React Hook Form fields. Returns true when at least one field
 * error was applied, so callers can fall back to a general error message otherwise.
 */
export const applyApiFieldErrors = <TFields extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFields>,
  fields: readonly Path<TFields>[],
): boolean => {
  if (!(error instanceof ApiError) || !error.fieldErrors) return false;

  let applied = false;
  for (const field of fields) {
    const message = error.fieldErrors[field];
    if (message) {
      setError(field, { type: 'server', message });
      applied = true;
    }
  }
  return applied;
};
