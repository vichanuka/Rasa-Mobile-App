import {
  createListenerMiddleware,
  type TypedStartListening,
} from '@reduxjs/toolkit';

import { registerFavouritesListeners } from '../features/favourites/favouritesListeners';
import { registerSettingsListeners } from '../features/settings/settingsListeners';
import type { AppDispatch, RootState } from './store';

export type AppStartListening = TypedStartListening<RootState, AppDispatch>;

/**
 * Side effects that react to actions (e.g. "favourites changed → save them").
 * Each store gets its own instance, so tests don't share listeners.
 */
export function createAppListenerMiddleware() {
  const listenerMiddleware = createListenerMiddleware();
  const startAppListening =
    listenerMiddleware.startListening as AppStartListening;

  registerFavouritesListeners(startAppListening);
  registerSettingsListeners(startAppListening);

  return listenerMiddleware;
}
