/**
 * TEMPORARY (Phase 2): stand-in body for screens that are built in later steps.
 */
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { colors } from '../shared/theme/tokens';
import { Icon, type IconName } from '../shared/components';

type PlaceholderScreenProps = {
  name: string;
  icon: IconName;
  children?: ReactNode;
};

export function PlaceholderScreen({
  name,
  icon,
  children,
}: PlaceholderScreenProps) {
  return (
    <View className="flex-1 items-center justify-center gap-lg bg-background p-xl dark:bg-background-dark">
      <Icon name={icon} size={48} color={colors.primary.DEFAULT} />
      <Text className="text-heading font-bold text-text dark:text-text-dark">
        {name}
      </Text>
      <Text className="text-center text-body text-muted dark:text-muted-dark">
        Placeholder – built in a later step
      </Text>
      {children}
    </View>
  );
}
