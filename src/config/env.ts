import {
  DUMMYJSON_BASE_URL,
  THEMEALDB_API_KEY,
  THEMEALDB_BASE_URL,
} from '@env';

/**
 * App configuration, read from `.env` at build time (see `.env.example`).
 * The rest of the app imports from here, never from '@env' directly.
 *
 * Both APIs are public, so when a value is missing (e.g. someone cloned the
 * repo without creating `.env`) we fall back to the public default instead of
 * crashing.
 */
const withDefault = (value: string | undefined, fallback: string) =>
  value && value.trim() ? value.trim().replace(/\/+$/, '') : fallback;

const mealDbBaseUrl = withDefault(
  THEMEALDB_BASE_URL,
  'https://www.themealdb.com/api/json/v1',
);
const mealDbApiKey = withDefault(THEMEALDB_API_KEY, '1');

export const config = {
  /** TheMealDB endpoints live under /<key>/, e.g. .../v1/1/categories.php */
  mealDbUrl: `${mealDbBaseUrl}/${mealDbApiKey}`,
  dummyJsonUrl: withDefault(DUMMYJSON_BASE_URL, 'https://dummyjson.com'),
} as const;
