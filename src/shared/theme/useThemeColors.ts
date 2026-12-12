import { useColorScheme } from 'nativewind';

import { colors } from './tokens';

export type ColorMode = 'light' | 'dark';

type Tokens = typeof colors;
/** One flat colour per token, e.g. `palette.primary` → '#E0592A'. */
export type Palette = {
  [Name in keyof Tokens]: Tokens[Name] extends { DEFAULT: string }
    ? string
    : Tokens[Name];
};

const pick = (mode: ColorMode): Palette =>
  Object.fromEntries(
    Object.entries(colors).map(([name, value]) => [
      name,
      typeof value === 'string'
        ? value
        : mode === 'dark'
        ? value.dark
        : value.DEFAULT,
    ]),
  ) as Palette;

// Built once – components get the same object back on every render.
const palettes: Record<ColorMode, Palette> = {
  light: pick('light'),
  dark: pick('dark'),
};

/** The colour palette for a mode (light → `DEFAULT`, dark → `dark`). */
export const paletteFor = (mode: ColorMode): Palette => palettes[mode];

/** The colour mode currently applied to the UI (the one `dark:` classes use). */
export function useColorMode(): ColorMode {
  return useColorScheme().colorScheme === 'dark' ? 'dark' : 'light';
}

/**
 * Theme colours for things that can't take `className` – icon colours,
 * spinners, the tab bar. Follows the dark-mode toggle.
 */
export function useThemeColors(): Palette {
  return paletteFor(useColorMode());
}
