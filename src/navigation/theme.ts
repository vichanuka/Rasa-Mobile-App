import { DefaultTheme, type Theme } from '@react-navigation/native';

import { colors } from '../shared/theme/tokens';

/**
 * React Navigation styles headers and tab bars itself (no `className`),
 * so its colours are mapped from the design tokens here.
 */
export const lightNavigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary.DEFAULT,
    background: colors.background.DEFAULT,
    card: colors.surface.DEFAULT,
    text: colors.text.DEFAULT,
    border: colors.border.DEFAULT,
    notification: colors.danger.DEFAULT,
  },
};
