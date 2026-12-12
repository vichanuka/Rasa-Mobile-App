import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import { mealsApi } from '../features/meals/mealsApi';
import settingsReducer from '../features/settings/settingsSlice';

/**
 * Every feature's reducer is registered here. Later steps add favourites.
 */
const rootReducer = combineReducers({
  auth: authReducer,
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
    // RTK Query's middleware handles request lifecycles and caching.
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(authApi.middleware, mealsApi.middleware),
  });
}

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
