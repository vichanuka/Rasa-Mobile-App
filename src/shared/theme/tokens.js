/**
 * Design tokens – the single source of truth for colours, spacing,
 * typography and radii.
 *
 * Plain CommonJS so that BOTH of these can read it:
 *  - tailwind.config.js (Node) → generates classes like `bg-primary`, `p-md`, `text-title`
 *  - app code (TypeScript, via allowJs) → for places that can't take `className`,
 *    e.g. Feather icon `color` props and the React Navigation theme.
 *
 * Colour pairs: `DEFAULT` is the light-mode value, `dark` is the dark-mode value.
 * Usage in classes: `bg-background dark:bg-background-dark`.
 */

const colors = {
  // Brand – warm "spice" orange for a food app
  primary: {
    DEFAULT: '#C64F25', // 4.6:1 on white – readable as text and behind white text
    dark: '#F07A4F',
  },
  onPrimary: '#FFFFFF', // text/icons placed on top of primary

  // Surfaces
  background: {
    DEFAULT: '#FFFFFF',
    dark: '#141110',
  },
  surface: {
    DEFAULT: '#FFFFFF',
    dark: '#221D1B',
  },
  border: {
    DEFAULT: '#E8E2DE', // soft warm grey that sits cleanly on white
    dark: '#3A322E',
  },

  // Text
  text: {
    DEFAULT: '#2B2321',
    dark: '#F5EFEB',
  },
  muted: {
    DEFAULT: '#7A6E69',
    dark: '#A89C96',
  },

  // Status
  danger: {
    DEFAULT: '#D93636',
    dark: '#F06A6A',
  },
  success: {
    DEFAULT: '#2C8453',
    dark: '#5CC08A',
  },
  warning: {
    DEFAULT: '#9F691B',
    dark: '#E0A84A',
  },
};

// Spacing scale in dp → `p-md`, `gap-sm`, `mt-lg`, ...
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// Typography → `text-caption`, `text-body`, `text-title`, ...
const fontSize = {
  caption: { size: 12, lineHeight: 16 },
  label: { size: 14, lineHeight: 20 },
  body: { size: 16, lineHeight: 24 },
  title: { size: 20, lineHeight: 28 },
  heading: { size: 24, lineHeight: 32 },
  display: { size: 32, lineHeight: 40 },
};

// Corner radii → `rounded-sm`, `rounded-md`, `rounded-lg`
const radius = {
  sm: 6,
  md: 12,
  lg: 16,
};

// Minimum touch target (48 dp, per the brief) → `min-h-touch`, `min-w-touch`
const touchTarget = 48;

module.exports = { colors, spacing, fontSize, radius, touchTarget };
