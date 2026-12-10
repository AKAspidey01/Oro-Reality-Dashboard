/**
 * TEMPORARY local persistence used while the app is frontend-only. Feature API modules call
 * these helpers today and will call the backend (via services/api/http-client) later — the
 * rest of the app only sees async functions, so nothing else changes.
 */

export const readJson = <T>(key: string, isValid: (value: unknown) => value is T): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const writeJson = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (e.g. private mode): changes last for this page load only.
  }
};
