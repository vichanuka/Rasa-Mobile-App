import { Pressable, TextInput, View } from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';
import { Icon } from './Icon';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** Read by screen readers, e.g. "Search recipes". */
  accessibilityLabel?: string;
  onSubmitEditing?: () => void;
  /** Open the keyboard as soon as the bar appears. */
  autoFocus?: boolean;
};

/**
 * Search input: magnifier icon, text, and a clear (×) button once there's
 * text. At least 48 dp tall (touch target rule).
 */
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search…',
  accessibilityLabel = 'Search',
  onSubmitEditing,
  autoFocus = false,
}: SearchBarProps) {
  const palette = useThemeColors();

  return (
    <View className="min-h-touch flex-row items-center gap-sm rounded-full bg-surface pl-lg dark:bg-surface-dark">
      <Icon name="search" size={20} color={palette.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        autoFocus={autoFocus}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        accessibilityLabel={accessibilityLabel}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        className="flex-1 py-sm text-body text-text dark:text-text-dark"
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          className="min-h-touch min-w-touch items-center justify-center"
        >
          <Icon name="x" size={18} color={palette.muted} />
        </Pressable>
      ) : (
        // Keeps the right padding even when the clear button is hidden.
        <View className="w-md" />
      )}
    </View>
  );
}
