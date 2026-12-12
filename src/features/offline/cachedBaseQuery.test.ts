import type { BaseQueryApi, FetchBaseQueryError } from '@reduxjs/toolkit/query';

import {
  cacheKeyFor,
  freshnessOf,
  withOfflineCache,
  type CachedResponse,
  type ResponseCache,
} from './cachedBaseQuery';

/** In-memory stand-in for MMKV. */
function createMemoryCache(): ResponseCache & {
  entries: Map<string, CachedResponse>;
} {
  const entries = new Map<string, CachedResponse>();
  return {
    entries,
    read: key => entries.get(key),
    write: (key, entry) => {
      entries.set(key, entry);
    },
  };
}

const api = {} as BaseQueryApi;
const seafood = { url: '/filter.php', params: { c: 'Seafood' } };
const seafoodMeals = { meals: [{ idMeal: '1', strMeal: 'Fish pie' }] };

const succeeds = (data: unknown) => jest.fn(async () => ({ data }));
const fails = (error: FetchBaseQueryError) => jest.fn(async () => ({ error }));
const offline: FetchBaseQueryError = {
  status: 'FETCH_ERROR',
  error: 'TypeError: Network request failed',
};

describe('withOfflineCache', () => {
  it('returns network data and saves it with a timestamp', async () => {
    const cache = createMemoryCache();
    const query = withOfflineCache(
      succeeds(seafoodMeals),
      'meals',
      cache,
      () => 1000,
    );

    const result = await query(seafood, api, {});

    expect(result.data).toEqual(seafoodMeals);
    expect(result.meta).toMatchObject({ fromCache: false, savedAt: 1000 });
    expect(cache.read(cacheKeyFor('meals', seafood))).toEqual({
      data: seafoodMeals,
      savedAt: 1000,
    });
  });

  it('serves the saved copy when the device is offline', async () => {
    const cache = createMemoryCache();
    await withOfflineCache(
      succeeds(seafoodMeals),
      'meals',
      cache,
      () => 1000,
    )(seafood, api, {});

    const result = await withOfflineCache(fails(offline), 'meals', cache)(
      seafood,
      api,
      {},
    );

    expect(result.error).toBeUndefined();
    expect(result.data).toEqual(seafoodMeals);
    expect(result.meta).toMatchObject({ fromCache: true, savedAt: 1000 });
  });

  it('also falls back when the request times out', async () => {
    const cache = createMemoryCache();
    cache.write(cacheKeyFor('meals', seafood), {
      data: seafoodMeals,
      savedAt: 1,
    });

    const result = await withOfflineCache(
      fails({ status: 'TIMEOUT_ERROR', error: 'AbortError' }),
      'meals',
      cache,
    )(seafood, api, {});

    expect(result.data).toEqual(seafoodMeals);
  });

  it('returns the original error when offline with nothing saved', async () => {
    const result = await withOfflineCache(
      fails(offline),
      'meals',
      createMemoryCache(),
    )(seafood, api, {});
    expect(result.error).toEqual(offline);
  });

  it('does not hide real server errors behind old data', async () => {
    const cache = createMemoryCache();
    cache.write(cacheKeyFor('meals', seafood), {
      data: seafoodMeals,
      savedAt: 1,
    });
    const serverError: FetchBaseQueryError = { status: 500, data: 'Oops' };

    const result = await withOfflineCache(fails(serverError), 'meals', cache)(
      seafood,
      api,
      {},
    );

    expect(result.error).toEqual(serverError);
  });

  it('never caches non-GET requests such as logins', async () => {
    const cache = createMemoryCache();
    await withOfflineCache(succeeds({ token: 'secret' }), 'auth', cache)(
      { url: '/auth/login', method: 'POST', body: {} },
      api,
      {},
    );
    expect(cache.entries.size).toBe(0);
  });

  it('keeps working if saving to the cache fails', async () => {
    const brokenCache: ResponseCache = {
      read: () => undefined,
      write: () => {
        throw new Error('disk full');
      },
    };
    const result = await withOfflineCache(
      succeeds(seafoodMeals),
      'meals',
      brokenCache,
    )(seafood, api, {});
    expect(result.data).toEqual(seafoodMeals);
  });
});

describe('cacheKeyFor', () => {
  it('ignores the order of params', () => {
    expect(cacheKeyFor('m', { url: '/x', params: { a: 1, b: 2 } })).toBe(
      cacheKeyFor('m', { url: '/x', params: { b: 2, a: 1 } }),
    );
  });

  it('gives different requests different keys', () => {
    expect(
      cacheKeyFor('m', { url: '/filter.php', params: { c: 'Beef' } }),
    ).not.toBe(
      cacheKeyFor('m', { url: '/filter.php', params: { c: 'Seafood' } }),
    );
    expect(cacheKeyFor('m', '/categories.php')).toBe(
      'apiCache:m:/categories.php',
    );
  });
});

describe('freshnessOf', () => {
  it('reports a saved offline copy with its original time', () => {
    expect(freshnessOf({ fromCache: true, savedAt: 1000 } as never)).toEqual({
      updatedAt: 1000,
      fromCache: true,
    });
  });

  it('treats missing meta as fresh from the network, right now', () => {
    expect(freshnessOf(undefined, () => 5000)).toEqual({
      updatedAt: 5000,
      fromCache: false,
    });
  });
});

describe('withOfflineCache – endpoints that opt out', () => {
  const random = '/random.php';

  it('neither saves nor replays responses when offlineCache is false', async () => {
    const cache = createMemoryCache();
    const online = withOfflineCache(succeeds({ meals: [] }), 'test', cache);
    await online(random, api, { offlineCache: false });
    expect(cache.entries.size).toBe(0);

    // Even with a saved copy, an opted-out endpoint gets the real error.
    cache.write(cacheKeyFor('test', random), { data: 'old', savedAt: 1 });
    const offlineQuery = withOfflineCache(fails(offline), 'test', cache);
    const result = await offlineQuery(random, api, { offlineCache: false });
    expect(result.error).toEqual(offline);
  });
});
