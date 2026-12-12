import { Text, View } from 'react-native';

import { Icon } from '../../shared/components';
import { useThemeColors } from '../../shared/theme/useThemeColors';
import type { Freshness } from './cachedBaseQuery';
import { formatUpdatedAt } from './formatUpdatedAt';

/**
 * Small "Updated 14:05" line above a list, so the user knows how fresh it is.
 * An offline copy is marked as such, in the warning colour.
 */
export function UpdatedLabel({ updatedAt, fromCache }: Freshness) {
  const palette = useThemeColors();
  const text = formatUpdatedAt(updatedAt);
  return (
    <View
      className="flex-row items-center gap-xs"
      accessibilityLabel={fromCache ? `${text}. Saved offline copy.` : text}
    >
      <Icon
        name={fromCache ? 'wifi-off' : 'clock'}
        size={12}
        color={fromCache ? palette.warning : palette.muted}
      />
      <Text
        className={`text-caption ${
          fromCache
            ? 'text-warning dark:text-warning-dark'
            : 'text-muted dark:text-muted-dark'
        }`}
      >
        {fromCache ? `${text} · saved copy` : text}
      </Text>
    </View>
  );
}
