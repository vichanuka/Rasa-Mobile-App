import { ActivityIndicator, Text, View } from 'react-native';

import { Icon } from '../shared/components';
import { colors } from '../shared/theme/tokens';
import { useThemeColors } from '../shared/theme/useThemeColors';

/** Shown on app start while the saved session is checked. */
export function SplashScreen() {
  const palette = useThemeColors();
  return (
    <View
      accessibilityLabel="Loading Rasa"
      className="flex-1 items-center justify-center gap-lg bg-background dark:bg-background-dark"
    >
      <View className="h-20 w-20 items-center justify-center rounded-full bg-primary dark:bg-primary-dark">
        <Icon name="book-open" size={36} color={colors.onPrimary} />
      </View>
      <Text className="text-display font-bold text-text dark:text-text-dark">
        Rasa
      </Text>
      <ActivityIndicator color={palette.primary} />
    </View>
  );
}
