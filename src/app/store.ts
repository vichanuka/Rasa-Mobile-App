import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { mealsApi } from '../features/meals/mealsApi';
import settingsReducer from '../features/settings/settingsSlice';
import { loadInitialSettings } from '../features/settings/settingsStorage';
import { createAppListenerMiddleware } from './listeners';

/**
 * Every feature's reducer is registered here.
 */
const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  settings: settingsReducer,
  [authApi.reducerPath]: authApi.reducer,
  [mealsApi.reducerPath]: mealsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/**
 * Store factory. The app uses one store (below), but tests can call this to get
 * a fresh store, optionally starting from a given state.
 */
export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    // The listener middleware goes first (RTK recommendation); RTK Query's
    // middleware handles request lifecycles and caching.
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware()
        .prepend(createAppListenerMiddleware().middleware)
        .concat(authApi.middleware, mealsApi.middleware),
  });
}

// The app starts with the saved theme, so the first frame is already right.
export const store = setupStore({ settings: loadInitialSettings() });

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
