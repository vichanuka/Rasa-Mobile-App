import type { ComponentProps } from 'react';
import { Feather } from '@react-native-vector-icons/feather/static';

import { useThemeColors } from '../theme/useThemeColors';

export type IconName = ComponentProps<typeof Feather>['name'];

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * The only icon component used in the app (the brief requires Feather for all icons).
 * Icons can't take `className`, so the colour comes from the design tokens
 * instead. Default colour: the theme's text colour (follows dark mode).
 */
export function Icon({ name, size = 24, color }: IconProps) {
  const palette = useThemeColors();
  return <Feather name={name} size={size} color={color ?? palette.text} />;
}
