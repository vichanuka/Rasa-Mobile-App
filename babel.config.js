module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    // Zod 4 ships `export * as core from ...`, which Metro can't bundle without this.
    '@babel/plugin-transform-export-namespace-from',
    // Makes values from `.env` importable: `import { X } from '@env'` (build-time).
    [
      'module:react-native-dotenv',
      { moduleName: '@env', path: '.env', allowUndefined: true },
    ],
  ],
};
