import { ActivityIndicator, Text, View } from 'react-native';

import { colors } from '../theme/tokens';

type LoadingStateProps = {
  message?: string;
};

/** Full-area spinner shown while a screen's data is loading. */
export function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      className="flex-1 items-center justify-center gap-md p-xl"
    >
      <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      <Text className="text-body text-muted dark:text-muted-dark">
        {message}
      </Text>
    </View>
  );
}
