import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { config } from '../../config/env';
import {
  freshnessOf,
  withOfflineCache,
  type Freshness,
} from '../offline/cachedBaseQuery';
import {
  mergeCategoryLists,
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

export const mealsApi = createApi({
  reducerPath: 'mealsApi',
  // Network first; falls back to the last saved response when offline.
  baseQuery: withOfflineCache(
    fetchBaseQuery({ baseUrl: config.mealDbUrl, timeout: 15_000 }),
    'mealsApi',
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
     * "All": every category's meals combined (TheMealDB has no all-recipes
     * endpoint). Fetches the category names, then every category's list in
     * parallel. Each request goes through the offline cache, so after one
     * online visit this works offline too – and if a few lists can't be
     * loaded, the others are still shown.
     */
    getAllMeals: builder.query<MealList, void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const categoriesResult = await baseQuery('/categories.php');
        if (categoriesResult.error) {
          return { error: categoriesResult.error };
        }
        const names = (
          (categoriesResult.data as ApiCategoriesResponse).categories ?? []
        ).map(category => category.strCategory);

        const results = await Promise.all(
          names.map(category =>
            baseQuery({ url: '/filter.php', params: { c: category } }),
          ),
        );

        const lists: { category: string; meals: MealSummary[] }[] = [];
        const freshness: Freshness[] = [freshnessOf(categoriesResult.meta)];
        for (const [index, result] of results.entries()) {
          if (result.error) {
            continue;
          }
          const response = result.data as ApiMealsResponse<ApiMealSummary>;
          lists.push({
            category: names[index],
            meals: (response.meals ?? []).map(toMealSummary),
          });
          freshness.push(freshnessOf(result.meta));
        }

        // Nothing at all could be loaded → show the error (with retry).
        const firstError = results.find(result => result.error)?.error;
        if (lists.length === 0 && firstError) {
          return { error: firstError };
        }

        return {
          data: {
            meals: mergeCategoryLists(lists),
            // Labelled as a saved copy if any part came from the disk cache,
            // and dated by its oldest part.
            fromCache: freshness.some(part => part.fromCache),
            updatedAt: Math.min(...freshness.map(part => part.updatedAt)),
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
  useGetAllMealsQuery,
  useSearchMealsQuery,
} = mealsApi;
