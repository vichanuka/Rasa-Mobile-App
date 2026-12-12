import { Pressable, Switch, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { selectThemeMode, setThemeMode } from '../settingsSlice';

/**
 * "Dark mode" row with a switch. The whole row is the touch target (≥ 48dp),
 * not just the small switch. The choice is saved and survives restarts.
 */
export function DarkModeToggle() {
  const dispatch = useAppDispatch();
  const isDark = useAppSelector(selectThemeMode) === 'dark';
  const palette = useThemeColors();
  const setDark = (dark: boolean) => {
    dispatch(setThemeMode(dark ? 'dark' : 'light'));
  };

  return (
    <Pressable
      onPress={() => setDark(!isDark)}
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      accessibilityState={{ checked: isDark }}
      className="min-h-touch flex-row items-center gap-md px-lg py-md active:bg-border dark:active:bg-border-dark"
    >
      <Icon name={isDark ? 'moon' : 'sun'} size={20} color={palette.muted} />
      <View className="flex-1">
        <Text className="text-body text-text dark:text-text-dark">
          Dark mode
        </Text>
        <Text className="text-caption text-muted dark:text-muted-dark">
          {isDark ? 'On' : 'Off'}
        </Text>
      </View>
      <Switch
        value={isDark}
        onValueChange={setDark}
        // The row already announces itself as the switch.
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        trackColor={{ false: palette.border, true: palette.primary }}
        thumbColor={palette.surface}
        ios_backgroundColor={palette.border}
      />
    </Pressable>
  );
}
