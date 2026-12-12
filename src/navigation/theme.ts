import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { paletteFor, type ColorMode } from '../shared/theme/useThemeColors';

/**
 * React Navigation styles headers and tab bars itself (no `className`),
 * so its colours are mapped from the design tokens here – one theme per mode.
 */
export function navigationThemeFor(mode: ColorMode): Theme {
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const palette = paletteFor(mode);
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      notification: palette.danger,
    },
  };
}
