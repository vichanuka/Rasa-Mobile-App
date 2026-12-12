import { useNetInfo, type NetInfoState } from '@react-native-community/netinfo';

type ConnectionInfo = Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>;

/**
 * Are we definitely offline?
 *  - isConnected false          → no Wi-Fi / mobile data at all (e.g. airplane mode)
 *  - isInternetReachable false  → connected to a network, but it has no internet
 *  - `null` means "not known yet" (e.g. right at start-up) – treated as online,
 *    so the banner doesn't flash on every launch.
 */
export function isOffline({
  isConnected,
  isInternetReachable,
}: ConnectionInfo): boolean {
  return isConnected === false || isInternetReachable === false;
}

/** Re-renders whenever connectivity changes. */
export function useIsOffline(): boolean {
  return isOffline(useNetInfo());
}
