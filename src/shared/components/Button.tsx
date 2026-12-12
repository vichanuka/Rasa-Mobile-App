import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { Icon, type IconName } from './Icon';

type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
};

const containerClass: Record<ButtonVariant, string> = {
  primary: 'bg-primary dark:bg-primary-dark',
  secondary:
    'border border-primary bg-surface dark:border-primary-dark dark:bg-surface-dark',
};

const textClass: Record<ButtonVariant, string> = {
  primary: 'text-onPrimary',
  secondary: 'text-primary dark:text-primary-dark',
};

/**
 * App-wide button. Always at least 48 dp tall (touch target rule).
 * While `loading` it shows a spinner and ignores presses.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  accessibilityLabel,
}: ButtonProps) {
  const palette = useThemeColors();
  const isInactive = disabled || loading;
  const contentColor =
    variant === 'primary' ? colors.onPrimary : palette.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      className={`min-h-touch flex-row items-center justify-center gap-sm rounded-md px-lg active:opacity-80 ${
        containerClass[variant]
      } ${isInactive ? 'opacity-50' : ''}`}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        icon && <Icon name={icon} size={20} color={contentColor} />
      )}
      <Text className={`text-body font-semibold ${textClass[variant]}`}>
        {title}
      </Text>
    </Pressable>
  );
}
