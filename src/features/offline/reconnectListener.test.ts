import {
  watchConnectivity,
  type SubscribeToConnection,
} from './reconnectListener';

/** A fake NetInfo we can push connection states into. */
function createFakeNetInfo() {
  let listener: Parameters<SubscribeToConnection>[0] = () => {};
  const unsubscribe = jest.fn();
  const subscribe: SubscribeToConnection = l => {
    listener = l;
    return unsubscribe;
  };
  return {
    subscribe,
    unsubscribe,
    online: () => listener({ isConnected: true, isInternetReachable: true }),
    offline: () => listener({ isConnected: false, isInternetReachable: false }),
  };
}

function setup() {
  const netInfo = createFakeNetInfo();
  const onOnline = jest.fn();
  const onOffline = jest.fn();
  const stop = watchConnectivity(netInfo.subscribe, { onOnline, onOffline });
  return { netInfo, onOnline, onOffline, stop };
}

describe('watchConnectivity', () => {
  it('does nothing for the first report at start-up', () => {
    const { netInfo, onOnline, onOffline } = setup();

    netInfo.online();

    expect(onOnline).not.toHaveBeenCalled();
    expect(onOffline).not.toHaveBeenCalled();
  });

  it('reports going offline and coming back online', () => {
    const { netInfo, onOnline, onOffline } = setup();

    netInfo.online();
    netInfo.offline();
    expect(onOffline).toHaveBeenCalledTimes(1);

    netInfo.online();
    expect(onOnline).toHaveBeenCalledTimes(1);
  });

  it('ignores repeated reports of the same state', () => {
    const { netInfo, onOnline } = setup();

    netInfo.offline(); // app started offline
    netInfo.online();
    netInfo.online(); // e.g. switched Wi-Fi → mobile data
    netInfo.online();

    expect(onOnline).toHaveBeenCalledTimes(1);
  });

  it('stops listening when unsubscribed', () => {
    const { netInfo, stop } = setup();

    stop();

    expect(netInfo.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
