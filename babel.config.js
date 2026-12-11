module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    // Zod 4 ships `export * as core from ...`, which Metro can't bundle without this.
    '@babel/plugin-transform-export-namespace-from',
  ],
};
