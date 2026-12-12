import { isAnyOf } from '@reduxjs/toolkit';

import type { AppStartListening } from '../../app/listeners';
import { loggedIn, loggedOut, sessionRestored } from '../auth/authSlice';
import {
  favouriteAdded,
  favouriteRemoved,
  favouritesLoaded,
  favouriteToggled,
} from './favouritesSlice';
import { loadFavourites, saveFavourites } from './favouritesStorage';

/**
 * Keeps favourites in sync with storage, outside the reducers (which must
 * stay pure) and outside the screens (which shouldn't know about storage).
 */
export function registerFavouritesListeners(startListening: AppStartListening) {
  // Logged in (or session restored on app start) → load that user's favourites.
  startListening({
    matcher: isAnyOf(loggedIn, sessionRestored),
    effect: (_action, api) => {
      const user = api.getState().auth.user;
      api.dispatch(favouritesLoaded(user ? loadFavourites(user.id) : []));
    },
  });

  // Logged out → clear the list in memory (the saved copy stays for next login).
  startListening({
    actionCreator: loggedOut,
    effect: (_action, api) => {
      api.dispatch(favouritesLoaded([]));
    },
  });

  // Any change → save the whole list for the current user.
  startListening({
    matcher: isAnyOf(favouriteAdded, favouriteRemoved, favouriteToggled),
    effect: (_action, api) => {
      const { auth, favourites } = api.getState();
      if (auth.user) {
        saveFavourites(auth.user.id, favourites.items);
      }
    },
  });
}
