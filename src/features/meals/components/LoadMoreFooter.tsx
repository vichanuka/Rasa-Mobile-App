import { ActivityIndicator, Text, View } from 'react-native';

import { Button, Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';

export type LoadMoreState =
  /** Next batch is downloading. */
  | 'loading'
  /** Next batch failed (online): server/timeout problem. */
  | 'error'
  /** Next batch failed and the device is offline (no saved copy of it). */
  | 'offline'
  /** More batches exist; shown only if auto-loading didn't start. */
  | 'more'
  /** Every category is loaded. */
  | 'end';

type LoadMoreFooterProps = {
  state: LoadMoreState;
  /** Fetch the next batch (retry, or load more by hand). */
  onLoadMore: () => void;
};

/**
 * Bottom of the "All" list while it loads in batches as the user scrolls.
 * The next batch normally loads by itself near the end of the list; this
 * footer shows that it is happening, why it failed, or that nothing is left.
 */
export function LoadMoreFooter({ state, onLoadMore }: LoadMoreFooterProps) {
  const palette = useThemeColors();

  if (state === 'loading') {
    return (
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Loading more recipes"
        className="flex-row items-center justify-center gap-sm py-lg"
      >
        <ActivityIndicator color={palette.primary} />
        <Text className="text-label text-muted dark:text-muted-dark">
          Loading more recipes…
        </Text>
      </View>
    );
  }

  if (state === 'end') {
    return (
      <View className="flex-row items-center justify-center gap-sm py-lg">
        <Icon name="check-circle" size={16} color={palette.muted} />
        <Text className="text-label text-muted dark:text-muted-dark">
          You’ve seen every recipe
        </Text>
      </View>
    );
  }

  if (state === 'more') {
    return (
      <View className="py-md">
        <Button
          title="Load more recipes"
          variant="secondary"
          icon="chevron-down"
          onPress={onLoadMore}
        />
      </View>
    );
  }

  // 'error' | 'offline'
  const offline = state === 'offline';
  return (
    <View className="items-center gap-sm py-lg">
      <View className="flex-row items-center gap-sm">
        <Icon
          name={offline ? 'wifi-off' : 'alert-circle'}
          size={16}
          color={palette.muted}
        />
        <Text className="text-label text-muted dark:text-muted-dark">
          {offline
            ? 'You’re offline – more recipes when you reconnect.'
            : 'Couldn’t load more recipes.'}
        </Text>
      </View>
      <Button
        title="Try again"
        variant="secondary"
        icon="refresh-cw"
        onPress={onLoadMore}
      />
    </View>
  );
}
