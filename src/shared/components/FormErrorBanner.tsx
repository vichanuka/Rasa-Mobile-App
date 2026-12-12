import { Text, View } from 'react-native';

import { colors } from '../theme/tokens';
import { Icon } from './Icon';

/** Red banner for a form-level error (e.g. the server rejected the request). */
export function FormErrorBanner({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-sm rounded-md border border-danger bg-danger/10 p-md dark:border-danger-dark"
    >
      <Icon name="alert-circle" size={20} color={colors.danger.DEFAULT} />
      <Text className="flex-1 text-label text-danger dark:text-danger-dark">
        {message}
      </Text>
    </View>
  );
}
