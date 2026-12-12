/**
 * Types for values injected from `.env` by react-native-dotenv.
 * Each may be undefined if `.env` is missing; src/config/env.ts handles that.
 */
declare module '@env' {
  export const THEMEALDB_BASE_URL: string | undefined;
  export const THEMEALDB_API_KEY: string | undefined;
  export const DUMMYJSON_BASE_URL: string | undefined;
}
