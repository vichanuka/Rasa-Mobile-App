// node_modules packages that ship untranspiled code (ES modules / JSX) and must be
// compiled by Babel before Jest can run them. Everything else in node_modules is skipped.
const packagesToTransform = [
  '(jest-)?react-native',
  '@react-native(-community)?',
  // Styling
  'nativewind',
  'react-native-css-interop',
  'react-native-reanimated',
  'react-native-worklets',
  'react-native-safe-area-context',
  // Icons
  '@react-native-vector-icons',
  // Navigation
  '@react-navigation',
  // Storage
  'react-native-mmkv',
  'react-native-nitro-modules',
  'nitro-core',
  // State management
  'react-redux',
  '@reduxjs/toolkit',
  'redux',
  'immer',
  'reselect',
];

module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest/setup.js'],
  transformIgnorePatterns: [
    `node_modules/(?!(${packagesToTransform.join('|')})/)`,
  ],
  moduleNameMapper: {
    // Jest can't parse CSS; global.css is only used by Metro.
    '\\.css$': '<rootDir>/jest/styleMock.js',
  },
};
