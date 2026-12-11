import { Text, View } from 'react-native';

import { colors } from '../theme/tokens';
import { Button } from './Button';
import { Icon } from './Icon';

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
};

/** Full-area error message with an optional "Try again" button. */
export function ErrorState({
  title = 'Something went wrong',
  message = 'Please check your connection and try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-md p-xl">
      <Icon name="alert-circle" size={48} color={colors.danger.DEFAULT} />
      <Text className="text-center text-title font-semibold text-text dark:text-text-dark">
        {title}
      </Text>
      <Text className="text-center text-body text-muted dark:text-muted-dark">
        {message}
      </Text>
      {onRetry && (
        <Button title="Try again" icon="refresh-cw" onPress={onRetry} />
      )}
    </View>
  );
}
