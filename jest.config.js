module.exports = {
  preset: '@react-native/jest-preset',
  // Compile these node_modules packages with Babel (they ship untranspiled code / JSX).
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|nativewind|react-native-css-interop|react-native-reanimated|react-native-worklets|react-native-safe-area-context|@react-native-vector-icons)/)',
  ],
  moduleNameMapper: {
    // Jest can't parse CSS; global.css is only used by Metro.
    '\\.css$': '<rootDir>/jest/styleMock.js',
  },
};
