/* global jest */

// react-native-keychain is a native module, so tests use an in-memory stand-in
// with the same API. `__reset()` clears it between tests.
jest.mock('react-native-keychain', () => {
  const entries = new Map();
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
    },
    STORAGE_TYPE: { AES_GCM_NO_AUTH: 'KeystoreAESGCM_NoAuth' },
    setGenericPassword: jest.fn(async (username, password, options = {}) => {
      entries.set(options.service ?? 'default', { username, password });
      return { service: options.service ?? 'default', storage: 'mock' };
    }),
    getGenericPassword: jest.fn(async (options = {}) => {
      const entry = entries.get(options.service ?? 'default');
      return entry
        ? { ...entry, service: options.service ?? 'default', storage: 'mock' }
        : false;
    }),
    resetGenericPassword: jest.fn(async (options = {}) =>
      entries.delete(options.service ?? 'default'),
    ),
    __reset: () => entries.clear(),
  };
});
