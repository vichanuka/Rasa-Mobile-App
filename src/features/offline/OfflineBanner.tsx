import { Text, View } from 'react-native';

import { Icon } from '../../shared/components';
import { colors } from '../../shared/theme/tokens';
import { useIsOffline } from './networkStatus';

/**
 * Shown while the device is offline (offline-first twist), and announced by
 * screen readers. Disappears by itself when the connection comes back.
 */
export function OfflineBanner() {
  const offline = useIsOffline();

  if (!offline) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="min-h-touch flex-row items-center gap-sm bg-text px-lg py-sm dark:bg-surface-dark"
    >
      <Icon name="wifi-off" size={18} color={colors.warning.dark} />
      <Text className="flex-1 text-label text-background">
        You’re offline – showing saved recipes and favourites.
      </Text>
    </View>
  );
}
