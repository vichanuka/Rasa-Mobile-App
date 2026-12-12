import { Text, View } from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';
import { Icon } from './Icon';

/** Red banner for a form-level error (e.g. the server rejected the request). */
export function FormErrorBanner({ message }: { message?: string }) {
  const palette = useThemeColors();
  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-sm rounded-md border border-danger bg-danger/10 p-md dark:border-danger-dark"
    >
      <Icon name="alert-circle" size={20} color={palette.danger} />
      <Text className="flex-1 text-label text-danger dark:text-danger-dark">
        {message}
      </Text>
    </View>
  );
}
