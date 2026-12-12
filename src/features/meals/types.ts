/**
 * TheMealDB types.
 *
 * `Api*` types mirror the raw JSON (str-prefixed fields, nulls, 20 numbered
 * ingredient fields). The app never uses them directly: mealMappers.ts turns
 * them into the clean `Category` / `MealSummary` / `Meal` models below.
 */

/* ------------------------------ Raw API JSON ------------------------------ */

export type ApiCategory = {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
};

/** Item from filter.php (a list): only id, name and image. */
export type ApiMealSummary = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
};

/** Item from lookup.php (full recipe). Ingredients are strIngredient1..20. */
export type ApiMeal = ApiMealSummary & {
  strCategory: string | null;
  strArea: string | null;
  /** Newer recipes leave strArea empty and use this instead. */
  strCountry?: string | null;
  strInstructions: string | null;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  [numberedField: `strIngredient${number}` | `strMeasure${number}`]:
    | string
    | null
    | undefined;
};

/** TheMealDB answers "nothing found" with `{ meals: null }` (HTTP 200). */
export type ApiMealsResponse<T> = { meals: T[] | null };
export type ApiCategoriesResponse = { categories: ApiCategory[] | null };

/* ------------------------------- App models ------------------------------- */

export type Category = {
  id: string;
  name: string;
  thumbnail: string;
  description: string;
};

/** A meal in a list (category, search, "All"): card data + its category. */
export type MealListItem = MealSummary & { category?: string };

export type MealSummary = {
  id: string;
  name: string;
  thumbnail: string;
};

export type Ingredient = {
  name: string;
  measure: string; // may be '' (e.g. "Salt" with no amount)
};

export type Meal = MealSummary & {
  category: string | null;
  area: string | null;
  instructions: string;
  tags: string[];
  youtubeUrl: string | null;
  sourceUrl: string | null;
  ingredients: Ingredient[];
};
