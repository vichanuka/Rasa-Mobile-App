import { combineReducers, configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import settingsReducer from '../features/settings/settingsSlice';

/**
 * Every feature's reducer is registered here. Later steps add favourites
 * and the RTK Query API slices (plus their middleware).
 */
const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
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
  });
}

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
