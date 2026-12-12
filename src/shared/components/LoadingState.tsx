import { ActivityIndicator, Text, View } from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';

type LoadingStateProps = {
  message?: string;
};

/** Full-area spinner shown while a screen's data is loading. */
export function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
  const palette = useThemeColors();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      className="flex-1 items-center justify-center gap-md p-xl"
    >
      <ActivityIndicator size="large" color={palette.primary} />
      <Text className="text-body text-muted dark:text-muted-dark">
        {message}
      </Text>
    </View>
  );
}
