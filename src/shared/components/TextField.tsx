import { useState, type ComponentRef, type Ref } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';
import { Icon, type IconName } from './Icon';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  icon?: IconName;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

/**
 * Labelled text input with an optional leading icon and an error message.
 * If `secureTextEntry` is set, an eye button lets the user show/hide the text.
 * `ref` is forwarded (React 19 style) so react-hook-form can focus the field.
 */
export function TextField({
  label,
  error,
  icon,
  secureTextEntry,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) {
  const palette = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  const borderClass = error
    ? 'border-danger dark:border-danger-dark'
    : isFocused
    ? 'border-primary dark:border-primary-dark'
    : 'border-border dark:border-border-dark';

  return (
    <View className="gap-xs">
      <Text className="text-label font-semibold text-text dark:text-text-dark">
        {label}
      </Text>

      <View
        className={`min-h-touch flex-row items-center gap-sm rounded-md border bg-surface px-md dark:bg-surface-dark ${borderClass}`}
      >
        {icon && <Icon name={icon} size={20} color={palette.muted} />}

        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={palette.muted}
          secureTextEntry={secureTextEntry && isHidden}
          onFocus={event => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          className="flex-1 py-sm text-body text-text dark:text-text-dark"
          {...inputProps}
        />

        {secureTextEntry && (
          <Pressable
            onPress={() => setIsHidden(hidden => !hidden)}
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            className="min-h-touch min-w-touch items-center justify-center"
          >
            <Icon
              name={isHidden ? 'eye' : 'eye-off'}
              size={20}
              color={palette.muted}
            />
          </Pressable>
        )}
      </View>

      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          className="text-caption text-danger dark:text-danger-dark"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
