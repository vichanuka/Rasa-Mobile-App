import type {
  ApiCategory,
  ApiMeal,
  ApiMealSummary,
  Category,
  Ingredient,
  Meal,
  MealListItem,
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

/** search.php returns full meals; the cards only need the summary + category. */
export const toMealSearchResult = (meal: ApiMeal): MealListItem => ({
  ...toMealSummary(meal),
  category: meal.strCategory ? clean(meal.strCategory) : undefined,
});

/**
 * The "All" category shown first in the category row. TheMealDB has no such
 * category: its recipes are every real category's lists combined.
 */
export const ALL_CATEGORY: Category = {
  id: 'all',
  name: 'All',
  thumbnail: '',
  description: 'Recipes from every category',
};

export const isAllCategory = (name: string | null | undefined) =>
  name === ALL_CATEGORY.name;

/** "All" loads this many categories per batch (one batch = one "page"). */
export const CATEGORIES_PER_PAGE = 3;

/**
 * The category names in batch `page` (0-based), in TheMealDB's order:
 * batch 0 = Beef, Chicken, Dessert; batch 1 = Lamb, Miscellaneous, Pasta; …
 * Past the end → [].
 */
export function categoryBatch(
  names: string[],
  page: number,
  size: number = CATEGORIES_PER_PAGE,
): string[] {
  return page < 0 ? [] : names.slice(page * size, (page + 1) * size);
}

/** Batch number after `page`, or undefined when every category is loaded. */
export function nextCategoryBatch(
  names: string[],
  page: number,
  size: number = CATEGORIES_PER_PAGE,
): number | undefined {
  return (page + 1) * size < names.length ? page + 1 : undefined;
}

/**
 * Combines per-category lists into one, taking one meal from each category in
 * turn (Beef, Chicken, Dessert, Beef, …) so the top of the list is a mix
 * rather than a wall of one category. A meal listed twice is kept once.
 */
export function mergeCategoryLists(
  lists: { category: string; meals: MealSummary[] }[],
): MealListItem[] {
  const merged: MealListItem[] = [];
  const seen = new Set<string>();
  const longest = Math.max(0, ...lists.map(list => list.meals.length));
  for (let i = 0; i < longest; i++) {
    for (const { category, meals } of lists) {
      const meal = meals[i];
      if (meal && !seen.has(meal.id)) {
        seen.add(meal.id);
        merged.push({ ...meal, category });
      }
    }
  }
  return merged;
}

/**
 * Search terms are trimmed, lower-cased and have inner spaces collapsed, so
 * "Chicken", " chicken " and "CHICKEN" are ONE request – and one cached
 * (offline) result.
 */
export const normaliseSearchTerm = (text: string) =>
  text.trim().replace(/\s+/g, ' ').toLowerCase();

export const toMeal = (meal: ApiMeal): Meal => ({
  ...toMealSummary(meal),
  category: orNull(meal.strCategory),
  // Newer TheMealDB recipes put the cuisine in strCountry instead.
  area: orNull(meal.strArea) ?? orNull(meal.strCountry),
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

/** A line that is only a step label, e.g. "STEP 1", "Step 2:", "3" or "4." */
const STEP_LABEL_ONLY = /^(step\s*)?\d+\s*[.:)]?$/i;
/** Numbering at the start of a line, e.g. "1. ", "2) ", "Step 3: " */
const LEADING_NUMBER = /^(step\s*)?\d+\s*[.:)-]\s+/i;

/**
 * Splits TheMealDB's instruction text into steps. Recipes mix formats –
 * "STEP 1" on its own line, "1." prefixes, plain paragraphs – so labels and
 * numbering are removed and the screen numbers the steps itself.
 */
export function toInstructionSteps(instructions: string): string[] {
  return instructions
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0 && !STEP_LABEL_ONLY.test(line))
    .map(line => line.replace(LEADING_NUMBER, '').trim())
    .filter(Boolean);
}

/** A sentence end followed by the start of the next sentence. */
const SENTENCE_BREAK = /(?<=[.!?])\s+(?=[A-Z(])/;
/** Sentences shorter than this are joined to the previous step. */
const MIN_STEP_LENGTH = 40;

/**
 * Steps for the recipe (Details list and Cooking mode – both use this so the
 * numbering matches). Usually the same as toInstructionSteps, but some
 * TheMealDB recipes are one long paragraph: those are split into sentences,
 * joining very short sentences to the one before, so Cooking mode never
 * shows one huge step.
 */
export function toCookingSteps(instructions: string): string[] {
  const steps = toInstructionSteps(instructions);
  if (steps.length !== 1) {
    return steps;
  }

  const sentences = steps[0].split(SENTENCE_BREAK).filter(Boolean);
  return sentences.reduce<string[]>((result, sentence) => {
    const last = result[result.length - 1];
    if (
      last !== undefined &&
      (sentence.length < MIN_STEP_LENGTH || last.length < MIN_STEP_LENGTH)
    ) {
      result[result.length - 1] = `${last} ${sentence}`;
    } else {
      result.push(sentence);
    }
    return result;
  }, []);
}

/** Public TheMealDB web page for a recipe (opens in any browser). */
export const mealPageUrl = (id: string) =>
  `https://www.themealdb.com/meal/${id}`;

/**
 * Plain-text message for the system share sheet: name, category/cuisine,
 * ingredient list and a link to the full recipe. Plain text works in every
 * target app (WhatsApp, SMS, email, notes…).
 */
export function toShareMessage(meal: Meal): string {
  const about = [meal.category, meal.area].filter(Boolean).join(' · ');
  const ingredients = meal.ingredients.map(({ name, measure }) =>
    measure ? `• ${measure} ${name}` : `• ${name}`,
  );

  return [
    meal.name,
    about,
    ingredients.length > 0 ? `\nIngredients:\n${ingredients.join('\n')}` : '',
    `\nFull recipe: ${mealPageUrl(meal.id)}`,
    meal.youtubeUrl ? `Video: ${meal.youtubeUrl}` : '',
    '\nShared from Rasa',
  ]
    .filter(Boolean)
    .join('\n');
}
