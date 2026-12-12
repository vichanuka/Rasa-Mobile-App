import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { config } from '../../config/env';
import {
  freshnessOf,
  withOfflineCache,
  type Freshness,
} from '../offline/cachedBaseQuery';
import {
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
  MealSearchResult,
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

/** A category's meals, plus when they were fetched ("Updated 14:05"). */
export type MealList = Freshness & { meals: MealSummary[] };

/** Search hits, plus freshness (offline copies are labelled "saved copy"). */
export type MealSearchResults = Freshness & { meals: MealSearchResult[] };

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
      ): MealList => ({
        meals: (response.meals ?? []).map(toMealSummary),
        ...freshnessOf(meta),
      }),
    }),

    /**
     * Recipes whose name contains `term` (pass a normalised term – see
     * normaliseSearchTerm – so equal searches share one cache entry).
     * No match → [] (the API returns `{ meals: null }`).
     */
    searchMeals: builder.query<MealSearchResults, string>({
      query: term => ({ url: '/search.php', params: { s: term } }),
      transformResponse: (
        response: ApiMealsResponse<ApiMeal>,
        meta,
      ): MealSearchResults => ({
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
  useSearchMealsQuery,
} = mealsApi;
