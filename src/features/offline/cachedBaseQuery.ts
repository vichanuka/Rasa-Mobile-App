import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  FetchBaseQueryMeta,
} from '@reduxjs/toolkit/query';

import { readJson, writeJson } from '../../shared/storage/storage';

/**
 * OFFLINE-FIRST TWIST – the core piece.
 *
 * Wraps an RTK Query base query (normally `fetchBaseQuery`):
 *  1. Request succeeds  → return it, and save the raw response to disk (MMKV).
 *  2. Request fails because the device is offline / the request timed out
 *                       → return the saved copy instead, if there is one.
 *  3. Anything else (HTTP 4xx/5xx, or offline with nothing saved)
 *                       → return the original error, so screens show it.
 *
 * Because this sits *under* RTK Query, the screens don't change at all: they
 * just receive data, whether it came from the network or from the disk cache.
 */

export type CachedResponse = {
  data: unknown;
  /** When this copy was saved (ms since epoch) – shown as "Updated hh:mm". */
  savedAt: number;
};

/** Where responses are kept. MMKV in the app; an in-memory fake in tests. */
export type ResponseCache = {
  read(key: string): CachedResponse | undefined;
  write(key: string, entry: CachedResponse): void;
};

export const mmkvResponseCache: ResponseCache = {
  read: key => readJson<CachedResponse | undefined>(key, undefined),
  write: (key, entry) => writeJson(key, entry),
};

export type CachedMeta = FetchBaseQueryMeta & {
  /** True when the data came from the disk cache instead of the network. */
  fromCache?: boolean;
  /** When the data was fetched from the server (ms since epoch). */
  savedAt?: number;
};

/** How fresh a piece of data is – shown as "Updated hh:mm". */
export type Freshness = {
  /** When this data was fetched from the server (ms since epoch). */
  updatedAt: number;
  /** True when it is an offline copy from the disk cache. */
  fromCache: boolean;
};

/** Reads the freshness info out of a response's meta (in transformResponse). */
export function freshnessOf(
  meta: CachedMeta | undefined,
  now: () => number = Date.now,
): Freshness {
  return {
    updatedAt: meta?.savedAt ?? now(),
    fromCache: meta?.fromCache ?? false,
  };
}

type InnerBaseQuery = BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  {},
  FetchBaseQueryMeta
>;

/**
 * Per-endpoint switch (`extraOptions` in createApi):
 * `{ offlineCache: false }` = never save or replay this endpoint's responses.
 * For answers that are different every time, e.g. a random recipe.
 */
export type OfflineCacheOptions = { offlineCache?: boolean };

/** Only failures that mean "couldn't reach the server" fall back to the cache. */
export const isNetworkFailure = (error: FetchBaseQueryError) =>
  error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR';

/**
 * Stable cache key for a request: same URL + same params → same key,
 * whatever order the params were written in.
 */
export function cacheKeyFor(namespace: string, args: string | FetchArgs) {
  if (typeof args === 'string') {
    return `apiCache:${namespace}:${args}`;
  }
  const params = Object.entries(args.params ?? {})
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join('&');
  return `apiCache:${namespace}:${args.url}${params ? `?${params}` : ''}`;
}

const isReadRequest = (args: string | FetchArgs) =>
  typeof args === 'string' || !args.method || args.method === 'GET';

export function withOfflineCache(
  baseQuery: InnerBaseQuery,
  namespace: string,
  cache: ResponseCache = mmkvResponseCache,
  now: () => number = Date.now,
): BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  OfflineCacheOptions,
  CachedMeta
> {
  return async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);

    // Only GET requests are cached (never logins, sign-ups, etc.), and not
    // endpoints that opted out.
    if (!isReadRequest(args) || extraOptions?.offlineCache === false) {
      return result;
    }
    const key = cacheKeyFor(namespace, args);

    if (result.error === undefined) {
      const savedAt = now();
      try {
        cache.write(key, { data: result.data, savedAt });
      } catch {
        // A full/broken cache must never break a successful request.
      }
      return {
        ...result,
        meta: { ...result.meta, fromCache: false, savedAt },
      } as { data: unknown; meta: CachedMeta };
    }

    if (isNetworkFailure(result.error)) {
      const saved = cache.read(key);
      if (saved) {
        return {
          data: saved.data,
          meta: { ...result.meta, fromCache: true, savedAt: saved.savedAt },
        } as { data: unknown; meta: CachedMeta };
      }
    }

    return result;
  };
}
