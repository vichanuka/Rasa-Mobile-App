import type {
  ApiCategory,
  ApiMeal,
  ApiMealSummary,
  Category,
  Ingredient,
  Meal,
  MealSummary,
} from './types';

/** TheMealDB has at most 20 ingredient slots per recipe. */
const MAX_INGREDIENTS = 20;

const clean = (value: string | null | undefined) => value?.trim() ?? '';
const orNull = (value: string | null | undefined) => clean(value) || null;

/**
 * Collects strIngredient1..20 + strMeasure1..20 into a list,
 * skipping empty slots (the API pads unused ones with '' or null).
 */
export function toIngredients(meal: ApiMeal): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= MAX_INGREDIENTS; i++) {
    const name = clean(meal[`strIngredient${i}`]);
    if (name) {
      ingredients.push({ name, measure: clean(meal[`strMeasure${i}`]) });
    }
  }
  return ingredients;
}

export const toCategory = (category: ApiCategory): Category => ({
  id: category.idCategory,
  name: category.strCategory,
  thumbnail: category.strCategoryThumb,
  description: clean(category.strCategoryDescription),
});

export const toMealSummary = (meal: ApiMealSummary): MealSummary => ({
  id: meal.idMeal,
  name: clean(meal.strMeal),
  thumbnail: meal.strMealThumb,
});

export const toMeal = (meal: ApiMeal): Meal => ({
  ...toMealSummary(meal),
  category: orNull(meal.strCategory),
  area: orNull(meal.strArea),
  instructions: clean(meal.strInstructions),
  // "Meat,Casserole," → ['Meat', 'Casserole']
  tags: clean(meal.strTags)
    .split(',')
    .map(tag => tag.trim())
    .filter(Boolean),
  youtubeUrl: orNull(meal.strYoutube),
  sourceUrl: orNull(meal.strSource),
  ingredients: toIngredients(meal),
});

export type ThumbnailSize = 'small' | 'medium' | 'large';

/**
 * TheMealDB serves resized images when a size is appended to the URL
 * (…/photo.jpg/medium). Cards use "medium": ~3× smaller than the original.
 */
export const thumbnailUrl = (url: string, size: ThumbnailSize) =>
  url ? `${url.replace(/\/(small|medium|large)$/, '')}/${size}` : url;
