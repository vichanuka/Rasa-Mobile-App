import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { setupListeners } from '@reduxjs/toolkit/query';

import type { AppDispatch } from '../../app/store';
import { isOffline } from './networkStatus';

type ConnectionInfo = Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>;
type Unsubscribe = () => void;
/** Same shape as NetInfo.addEventListener – a fake one is used in tests. */
export type SubscribeToConnection = (
  listener: (state: ConnectionInfo) => void,
) => Unsubscribe;

/**
 * Calls `onOnline` / `onOffline` only when connectivity actually CHANGES.
 *
 * NetInfo reports its state many times (on start-up, when switching Wi-Fi ⇄
 * mobile data, …). Without this, every report would trigger a refetch of every
 * screen's data.
 */
export function watchConnectivity(
  subscribe: SubscribeToConnection,
  handlers: { onOnline: () => void; onOffline: () => void },
): Unsubscribe {
  let wasOffline: boolean | null = null; // null = first report not seen yet

  return subscribe(state => {
    const offline = isOffline(state);
    if (offline === wasOffline) {
      return;
    }
    // The first report only records the starting point – the screens are
    // fetching their data anyway.
    const isFirstReport = wasOffline === null;
    wasOffline = offline;
    if (isFirstReport) {
      return;
    }
    if (offline) {
      handlers.onOffline();
    } else {
      handlers.onOnline();
    }
  });
}

/**
 * OFFLINE-FIRST TWIST – "data refreshes when it comes back online".
 *
 * RTK Query can refetch everything on screen when the device reconnects
 * (`refetchOnReconnect` in mealsApi), but it only listens to the browser's
 * online/offline events, which React Native doesn't have. So we feed it
 * NetInfo's events instead. Returns a function that stops listening.
 */
export function setupReconnectRefetch(
  dispatch: AppDispatch,
  subscribe: SubscribeToConnection = NetInfo.addEventListener,
): Unsubscribe {
  return setupListeners(dispatch, (innerDispatch, { onOnline, onOffline }) =>
    watchConnectivity(subscribe, {
      onOnline: () => innerDispatch(onOnline()),
      onOffline: () => innerDispatch(onOffline()),
    }),
  );
}
