import { createMMKV } from 'react-native-mmkv';

/**
 * App-wide key-value storage (MMKV): fast, synchronous, survives restarts.
 * Used for non-secret data – favourites, cached API responses, settings.
 * Secrets (the auth token) go in the Keychain instead: see auth/sessionStorage.ts.
 *
 * Under Jest, MMKV automatically switches to an in-memory mock.
 */
export const storage = createMMKV({ id: 'rasa-storage' });

/** Read a JSON value; returns `fallback` if missing or unreadable. */
export function readJson<T>(key: string, fallback: T): T {
  const raw = storage.getString(key);
  if (raw === undefined) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback; // corrupted entry – behave as if it wasn't there
  }
}

export function writeJson(key: string, value: unknown): void {
  storage.set(key, JSON.stringify(value));
}

export function removeKey(key: string): void {
  storage.remove(key);
}
