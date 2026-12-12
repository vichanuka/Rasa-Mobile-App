import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { config } from '../../config/env';
import { toCategory, toMeal, toMealSummary } from './mealMappers';
import type {
  ApiCategoriesResponse,
  ApiMeal,
  ApiMealSummary,
  ApiMealsResponse,
  Category,
  Meal,
  MealSummary,
} from './types';

/**
 * TheMealDB recipes, via RTK Query. Screens use the generated hooks and get
 * data, loading and error state for free; responses are cached per argument,
 * so going back to a category already loaded is instant.
 *
 * (Step 6.2 swaps fetchBaseQuery for a version that also caches to disk,
 * for the offline-first twist.)
 */
export const mealsApi = createApi({
  reducerPath: 'mealsApi',
  baseQuery: fetchBaseQuery({ baseUrl: config.mealDbUrl, timeout: 15_000 }),
  endpoints: builder => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories.php',
      transformResponse: (response: ApiCategoriesResponse) =>
        (response.categories ?? []).map(toCategory),
    }),

    /** Meals in one category, e.g. "Seafood". Unknown category → []. */
    getMealsByCategory: builder.query<MealSummary[], string>({
      query: category => ({ url: '/filter.php', params: { c: category } }),
      transformResponse: (response: ApiMealsResponse<ApiMealSummary>) =>
        (response.meals ?? []).map(toMealSummary),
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
} = mealsApi;
