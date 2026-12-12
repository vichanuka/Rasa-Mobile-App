import {
  cacheKeyFor,
  mmkvResponseCache,
  type CachedResponse,
} from '../offline/cachedBaseQuery';
import { storage } from '../../shared/storage/storage';
import type { ApiMeal, ApiMealsResponse } from './types';

/** Offline-cache namespace of mealsApi (the second argument of withOfflineCache). */
export const MEALS_CACHE_NAMESPACE = 'mealsApi';

/** Disk key of a full recipe – the same key lookup.php?i={id} is saved under. */
const recipeKey = (id: string) =>
  cacheKeyFor(MEALS_CACHE_NAMESPACE, {
    url: '/lookup.php',
    params: { i: id },
  });
const RECIPE_KEY_PREFIX = recipeKey('');

/**
 * Every full recipe saved on this phone: each recipe opened online, every
 * favourite (saved when the heart is tapped) and every "Surprise me" result.
 * Used by Surprise me when offline.
 */
export function listSavedRecipes(): ApiMeal[] {
  return storage
    .getAllKeys()
    .filter(key => key.startsWith(RECIPE_KEY_PREFIX))
    .map(key => mmkvResponseCache.read(key))
    .map(entry => (entry?.data as ApiMealsResponse<ApiMeal> | undefined)?.meals)
    .flatMap(meals => (meals?.[0] ? [meals[0]] : []));
}

/**
 * Saves a full recipe as if it had been opened with lookup.php, so Details
 * and Cooking mode can open it offline later.
 */
export function saveRecipe(meal: ApiMeal, now: () => number = Date.now) {
  const entry: CachedResponse = {
    data: { meals: [meal] },
    savedAt: now(),
  };
  try {
    mmkvResponseCache.write(recipeKey(meal.idMeal), entry);
  } catch {
    // Saving is a bonus – never let it break showing the recipe.
  }
}
