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

// react-native-mmkv switches to its own in-memory mock under Jest, but importing
// it loads Nitro Modules, which looks for a native module at import time.
// A stub is enough – the mock MMKV never calls into Nitro.
jest.mock('react-native-nitro-modules', () => ({
  NitroModules: {
    createHybridObject: jest.fn(),
    hasHybridObject: jest.fn(() => false),
  },
}));

// NetInfo is native; use the official mock it ships for Jest (reports "online").
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
// The mock's useNetInfo() returns nothing by default; components that read the
// connection state (offline banner, image fallbacks) expect "online".
require('@react-native-community/netinfo').useNetInfo.mockReturnValue({
  isConnected: true,
  isInternetReachable: true,
});

// SafeAreaProvider renders nothing until the device reports its insets, which
// never happens in Jest. The library's own mock gives fixed insets instead.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
