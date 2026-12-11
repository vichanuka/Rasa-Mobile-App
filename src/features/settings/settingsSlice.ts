import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';

export type SettingsState = {
  themeMode: ThemeMode;
};

const initialState: SettingsState = {
  themeMode: 'light',
};

/**
 * App-level user preferences.
 * For now only the theme choice; it is applied to the UI and persisted in the
 * dark-mode step later on.
 */
const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    toggleThemeMode(state) {
      state.themeMode = state.themeMode === 'light' ? 'dark' : 'light';
    },
  },
  selectors: {
    selectThemeMode: state => state.themeMode,
  },
});

export const { setThemeMode, toggleThemeMode } = settingsSlice.actions;
export const { selectThemeMode } = settingsSlice.selectors;
export default settingsSlice.reducer;
