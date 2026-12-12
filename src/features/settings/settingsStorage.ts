import { Appearance } from 'react-native';

import { readJson, writeJson } from '../../shared/storage/storage';
import type { SettingsState, ThemeMode } from './settingsSlice';

const THEME_KEY = 'settings:themeMode';

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'light' || value === 'dark';

/** The saved theme, or null if the user never chose one. */
export function loadThemeMode(): ThemeMode | null {
  const saved = readJson<unknown>(THEME_KEY, null);
  return isThemeMode(saved) ? saved : null;
}

export function saveThemeMode(mode: ThemeMode) {
  writeJson(THEME_KEY, mode);
}

/**
 * Settings to start the app with: the saved choice, or – on first launch –
 * whatever the phone itself is set to.
 */
export function loadInitialSettings(): SettingsState {
  return {
    themeMode:
      loadThemeMode() ??
      (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'),
  };
}
