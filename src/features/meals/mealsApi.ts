import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { config } from '../../config/env';
import {
  freshnessOf,
  isNetworkFailure,
  withOfflineCache,
  type Freshness,
} from '../offline/cachedBaseQuery';
import {
  categoryBatch,
  mergeCategoryLists,
  nextCategoryBatch,
  toCategory,
  toMeal,
  toMealSearchResult,
  toMealSummary,
} from './mealMappers';
import type {
  ApiCategoriesResponse,
  ApiMeal,
  ApiMealSummary,
  ApiMealsResponse,
  Category,
  Meal,
  MealListItem,
  MealSummary,
} from './types';
import {
  listSavedRecipes,
  MEALS_CACHE_NAMESPACE,
  saveRecipe,
} from './savedRecipes';

/**
 * TheMealDB recipes, via RTK Query. Screens use the generated hooks and get
 * data, loading and error state for free; responses are cached per argument,
 * so going back to a category already loaded is instant.
 *
 * Offline-first: every response is also saved to disk, and served from there
 * when the device is offline (see offline/cachedBaseQuery.ts). When the device
 * comes back online, every query on screen is fetched again
 * (refetchOnReconnect + offline/reconnectListener.ts).
 */

/**
 * A list of meals (a category, "All", or search results), plus when it was
 * fetched – "Updated 14:05", or "saved copy" when it came from the disk cache.
 */
export type MealList = Freshness & { meals: MealListItem[] };

/**
 * Freshness of data made from several responses: a "saved copy" if any part
 * came from the disk cache, and dated by its oldest part.
 */
export function combineFreshness(parts: Freshness[]): Freshness {
  return {
    fromCache: parts.some(part => part.fromCache),
    updatedAt:
      parts.length > 0
        ? Math.min(...parts.map(part => part.updatedAt))
        : Date.now(),
  };
}

/**
 * The "All" batches loaded so far as one list (for the FlatList). Ids are
 * de-duplicated across batches, as FlatList keys must be unique.
 */
export function combineMealPages(pages: MealList[]): MealList {
  const seen = new Set<string>();
  const meals = pages
    .flatMap(page => page.meals)
    .filter(meal => !seen.has(meal.id) && Boolean(seen.add(meal.id)));
  return { meals, ...combineFreshness(pages) };
}

/** One "Surprise me" tap. A new `tap` number = a new request. */
export type RandomMealRequest = {
  tap: number;
  /** The recipe on screen now – not picked again from the saved ones. */
  excludeId?: string;
};

export type RandomMeal = {
  meal: Meal;
  /** True when offline: picked from recipes saved on this phone. */
  fromSaved: boolean;
};

export const mealsApi = createApi({
  reducerPath: 'mealsApi',
  // Network first; falls back to the last saved response when offline.
  baseQuery: withOfflineCache(
    fetchBaseQuery({ baseUrl: config.mealDbUrl, timeout: 15_000 }),
    MEALS_CACHE_NAMESPACE,
  ),
  // Offline-first: refetch what's on screen as soon as we're back online.
  refetchOnReconnect: true,
  endpoints: builder => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories.php',
      transformResponse: (response: ApiCategoriesResponse) =>
        (response.categories ?? []).map(toCategory),
    }),

    /** Meals in one category, e.g. "Seafood". Unknown category → []. */
    getMealsByCategory: builder.query<MealList, string>({
      query: category => ({ url: '/filter.php', params: { c: category } }),
      // `meta` says whether this came from the network or the offline cache.
      transformResponse: (
        response: ApiMealsResponse<ApiMealSummary>,
        meta,
        category,
      ): MealList => ({
        meals: (response.meals ?? []).map(meal => ({
          ...toMealSummary(meal),
          category,
        })),
        ...freshnessOf(meta),
      }),
    }),

    /**
     * "All", loaded in batches as the user scrolls (TheMealDB has no
     * all-recipes endpoint and no paging). The argument is the category
     * names, already loaded for the category row; each "page" is the next
     * CATEGORIES_PER_PAGE of them, fetched in parallel and mixed together.
     *
     * So opening Home fetches 3 category lists instead of 14. This is
     * batching by category, not server paging: each list still arrives whole.
     *
     * Each request goes through the offline cache (same keys as a single
     * category), so batches seen before also load offline. If some lists in
     * a batch fail, the rest are shown; only a batch with nothing loaded is an
     * error. RTK Query keeps the loaded batches and refetches all of them on
     * pull-to-refresh / reconnect.
     */
    getAllMealsPages: builder.infiniteQuery<MealList, string[], number>({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: (_lastPage, _allPages, lastPage, _pages, names) =>
          nextCategoryBatch(names, lastPage),
      },
      async queryFn(
        { queryArg: names, pageParam },
        _api,
        _extraOptions,
        baseQuery,
      ) {
        const batch = categoryBatch(names, pageParam);
        const results = await Promise.all(
          batch.map(category =>
            baseQuery({ url: '/filter.php', params: { c: category } }),
          ),
        );

        const lists: { category: string; meals: MealSummary[] }[] = [];
        const freshness: Freshness[] = [];
        for (const [index, result] of results.entries()) {
          if (result.error) {
            continue;
          }
          const response = result.data as ApiMealsResponse<ApiMealSummary>;
          lists.push({
            category: batch[index],
            meals: (response.meals ?? []).map(toMealSummary),
          });
          freshness.push(freshnessOf(result.meta));
        }

        // Nothing in this batch could be loaded → error (with retry).
        const firstError = results.find(result => result.error)?.error;
        if (lists.length === 0 && firstError) {
          return { error: firstError };
        }

        return {
          data: {
            meals: mergeCategoryLists(lists),
            ...combineFreshness(freshness),
          },
        };
      },
    }),

    /**
     * Recipes whose name contains `term` (pass a normalised term – see
     * normaliseSearchTerm – so equal searches share one cache entry).
     * No match → [] (the API returns `{ meals: null }`).
     */
    searchMeals: builder.query<MealList, string>({
      query: term => ({ url: '/search.php', params: { s: term } }),
      transformResponse: (
        response: ApiMealsResponse<ApiMeal>,
        meta,
      ): MealList => ({
        meals: (response.meals ?? []).map(toMealSearchResult),
        ...freshnessOf(meta),
      }),
    }),

    /**
     * "Surprise me": a random full recipe from random.php.
     *
     * Its responses are NOT saved under /random.php (offlineCache: false) –
     * replaying that would give the same "random" recipe every time offline.
     * Instead, the recipe is saved under its own lookup.php key, so Details
     * and Cooking mode can open it offline later. When offline, a random
     * recipe saved on this phone is picked (not the one already on screen).
     */
    getRandomMeal: builder.query<RandomMeal, RandomMealRequest>({
      extraOptions: { offlineCache: false },
      async queryFn({ excludeId }, _api, _extraOptions, baseQuery) {
        const result = await baseQuery('/random.php');

        if (!result.error) {
          const raw = (result.data as ApiMealsResponse<ApiMeal>).meals?.[0];
          if (!raw) {
            return {
              error: { status: 'CUSTOM_ERROR', error: 'No recipe returned' },
            };
          }
          saveRecipe(raw);
          return { data: { meal: toMeal(raw), fromSaved: false } };
        }

        if (!isNetworkFailure(result.error)) {
          return { error: result.error };
        }
        const saved = listSavedRecipes();
        const choices = saved.filter(meal => meal.idMeal !== excludeId);
        const pool = choices.length > 0 ? choices : saved;
        if (pool.length === 0) {
          return { error: result.error }; // offline and nothing saved yet
        }
        const pick = pool[Math.floor(Math.random() * pool.length)];
        return { data: { meal: toMeal(pick), fromSaved: true } };
      },
    }),

    /** One full recipe. Unknown id → null (the API returns 200 with no meal). */
    getMealById: builder.query<Meal | null, string>({
      query: id => ({ url: '/lookup.php', params: { i: id } }),
      transformResponse: (response: ApiMealsResponse<ApiMeal>) => {
        const meal = response.meals?.[0];
        return meal ? toMeal(meal) : null;
      },
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useGetMealByIdQuery,
  useGetAllMealsPagesInfiniteQuery,
  useSearchMealsQuery,
  useGetRandomMealQuery,
} = mealsApi;
