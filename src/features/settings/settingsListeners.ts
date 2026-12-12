import { isAnyOf } from '@reduxjs/toolkit';

import type { AppStartListening } from '../../app/listeners';
import {
  selectThemeMode,
  setThemeMode,
  toggleThemeMode,
} from './settingsSlice';
import { saveThemeMode } from './settingsStorage';

/** Theme changed → save it, so the app opens in the same theme next time. */
export function registerSettingsListeners(startListening: AppStartListening) {
  startListening({
    matcher: isAnyOf(setThemeMode, toggleThemeMode),
    effect: (_action, api) => {
      saveThemeMode(selectThemeMode(api.getState()));
    },
  });
}
