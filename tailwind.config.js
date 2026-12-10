const {
  colors,
  spacing,
  fontSize,
  radius,
  touchTarget,
} = require('./src/shared/theme/tokens');

// Tailwind wants CSS-style values; tokens are plain dp numbers.
const px = value => `${value}px`;
const mapValues = (obj, fn) =>
  Object.fromEntries(Object.entries(obj).map(([key, val]) => [key, fn(val)]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors,
      spacing: mapValues(spacing, px),
      fontSize: mapValues(fontSize, ({ size, lineHeight }) => [
        px(size),
        { lineHeight: px(lineHeight) },
      ]),
      borderRadius: mapValues(radius, px),
      minHeight: { touch: px(touchTarget) },
      minWidth: { touch: px(touchTarget) },
    },
  },
  plugins: [],
};
