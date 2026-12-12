import { Text, View } from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

type EmptyStateProps = {
  title: string;
  message?: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
};

/** Full-area message for "nothing here yet", with an optional action button. */
export function EmptyState({
  title,
  message,
  icon = 'inbox',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const palette = useThemeColors();
  return (
    <View className="flex-1 items-center justify-center gap-md p-xl">
      <Icon name={icon} size={48} color={palette.muted} />
      <Text className="text-center text-title font-semibold text-text dark:text-text-dark">
        {title}
      </Text>
      {message ? (
        <Text className="text-center text-body text-muted dark:text-muted-dark">
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction && (
        <Button title={actionLabel} variant="secondary" onPress={onAction} />
      )}
    </View>
  );
}
