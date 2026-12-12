import type { ComponentProps } from 'react';
import { Feather } from '@react-native-vector-icons/feather/static';

import { colors } from '../theme/tokens';

export type IconName = ComponentProps<typeof Feather>['name'];

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * The only icon component used in the app (the brief requires Feather for all icons).
 * Icons can't take `className`, so the colour comes from the design tokens instead.
 */
export function Icon({
  name,
  size = 24,
  color = colors.text.DEFAULT,
}: IconProps) {
  return <Feather name={name} size={size} color={color} />;
}
