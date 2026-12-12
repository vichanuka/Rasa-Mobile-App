import { readJson, writeJson } from '../../shared/storage/storage';
import type { FavouriteMeal } from './favouritesSlice';

/**
 * Favourites are saved per user (key `favourites:<userId>`), so two people
 * sharing a phone each see their own list after logging in. Logging out does
 * not delete them – they come back on the next login.
 */
const keyFor = (userId: number) => `favourites:${userId}`;

const isFavouriteMeal = (value: unknown): value is FavouriteMeal => {
  const item = value as Partial<FavouriteMeal> | null;
  return (
    typeof item?.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.thumbnail === 'string' &&
    typeof item.savedAt === 'number'
  );
};

export function loadFavourites(userId: number): FavouriteMeal[] {
  const saved = readJson<unknown>(keyFor(userId), []);
  // Ignore anything malformed (e.g. saved by an older app version).
  return Array.isArray(saved) ? saved.filter(isFavouriteMeal) : [];
}

export function saveFavourites(userId: number, favourites: FavouriteMeal[]) {
  writeJson(keyFor(userId), favourites);
}
