import { colorScheme } from 'nativewind';
import { useLayoutEffect } from 'react';
import { StatusBar } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import { selectThemeMode } from './settingsSlice';

/**
 * Applies the chosen theme (light/dark) to the whole app:
 *  - NativeWind switches every `dark:` class (and the native Appearance, so
 *    system dialogs and the keyboard follow too)
 *  - the status bar icons flip so they stay readable
 * Layout effect: applied before the screen is painted, so there's no flash.
 */
export function ThemeController() {
  const themeMode = useAppSelector(selectThemeMode);

  useLayoutEffect(() => {
    colorScheme.set(themeMode);
  }, [themeMode]);

  return (
    <StatusBar
      barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
    />
  );
}
