import { Appearance } from 'react-native';

import { setupStore } from '../../app/store';
import { storage } from '../../shared/storage/storage';
import {
  selectThemeMode,
  setThemeMode,
  toggleThemeMode,
} from './settingsSlice';
import { loadInitialSettings, loadThemeMode } from './settingsStorage';

describe('theme persistence', () => {
  beforeEach(() => {
    storage.clearAll();
    jest.restoreAllMocks();
  });

  it('saves the theme whenever it is changed', () => {
    const store = setupStore();

    store.dispatch(toggleThemeMode());
    expect(selectThemeMode(store.getState())).toBe('dark');
    expect(loadThemeMode()).toBe('dark');

    store.dispatch(setThemeMode('light'));
    expect(loadThemeMode()).toBe('light');
  });

  it('starts the next launch with the saved theme', () => {
    setupStore().dispatch(setThemeMode('dark'));

    // "Restart": a new store built the same way as the app's.
    const restarted = setupStore({ settings: loadInitialSettings() });

    expect(selectThemeMode(restarted.getState())).toBe('dark');
  });

  it("follows the phone's setting on first launch", () => {
    jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('dark');
    expect(loadInitialSettings().themeMode).toBe('dark');

    jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('light');
    expect(loadInitialSettings().themeMode).toBe('light');
  });

  it('ignores a corrupted saved value', () => {
    storage.set('settings:themeMode', '"purple"');
    expect(loadThemeMode()).toBeNull();
  });
});
