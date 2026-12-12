import { isOffline } from './networkStatus';

describe('isOffline', () => {
  it.each([
    ['airplane mode / no network', false, false, true],
    ['network without internet (e.g. captive Wi-Fi)', true, false, true],
    ['no network, reachability unknown', false, null, true],
    ['online', true, true, false],
    ['connected, reachability still being checked', true, null, false],
    ['nothing known yet at start-up', null, null, false],
  ])('%s → %s', (_case, isConnected, isInternetReachable, expected) => {
    expect(isOffline({ isConnected, isInternetReachable })).toBe(expected);
  });
});
