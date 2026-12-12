import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { MealSummary } from '../meals/types';

/**
 * A saved recipe. We keep a small copy of the card data (not just the id) so
 * the Favourites tab can show it without calling the API – which is what makes
 * favourites work offline.
 */
export type FavouriteMeal = MealSummary & {
  category: string | null;
  /** When it was saved (ms since epoch) – favourites are listed newest first. */
  savedAt: number;
};

/** What callers pass in; `savedAt` is added by the action itself. */
export type FavouriteInput = MealSummary & { category?: string | null };

export type FavouritesState = {
  /** Newest first. Never contains the same meal id twice. */
  items: FavouriteMeal[];
};

const initialState: FavouritesState = { items: [] };

/**
 * `prepare` adds the timestamp when the action is created, because reducers
 * must be pure (no Date.now() inside them) – this also makes them easy to test.
 */
const withTimestamp = (meal: FavouriteInput, savedAt = Date.now()) => ({
  payload: {
    id: meal.id,
    name: meal.name,
    thumbnail: meal.thumbnail,
    category: meal.category ?? null,
    savedAt,
  } satisfies FavouriteMeal,
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteAdded: {
      reducer(state, action: PayloadAction<FavouriteMeal>) {
        const exists = state.items.some(item => item.id === action.payload.id);
        if (!exists) {
          state.items.unshift(action.payload);
        }
      },
      prepare: withTimestamp,
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    /** Heart button: add if missing, remove if present. */
    favouriteToggled: {
      reducer(state, action: PayloadAction<FavouriteMeal>) {
        const index = state.items.findIndex(
          item => item.id === action.payload.id,
        );
        if (index >= 0) {
          state.items.splice(index, 1);
        } else {
          state.items.unshift(action.payload);
        }
      },
      prepare: withTimestamp,
    },
    /** Replaces everything – used to load saved favourites at start-up (Step 5.4). */
    favouritesLoaded(state, action: PayloadAction<FavouriteMeal[]>) {
      state.items = action.payload;
    },
  },
  selectors: {
    selectFavourites: state => state.items,
    selectFavouriteCount: state => state.items.length,
  },
});

export const {
  favouriteAdded,
  favouriteRemoved,
  favouriteToggled,
  favouritesLoaded,
} = favouritesSlice.actions;
export const { selectFavourites, selectFavouriteCount } =
  favouritesSlice.selectors;

/** Set of saved ids, memoised so checking many cards is cheap. */
export const selectFavouriteIds = createSelector(
  [selectFavourites],
  items => new Set(items.map(item => item.id)),
);

/** Is this meal saved? Usage: useAppSelector(state => selectIsFavourite(state, id)) */
export const selectIsFavourite = (
  state: { favourites: FavouritesState },
  mealId: string,
) => selectFavouriteIds(state).has(mealId);

export default favouritesSlice.reducer;
