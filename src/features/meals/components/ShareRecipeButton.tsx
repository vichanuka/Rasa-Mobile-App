import { Alert, Pressable, Share } from 'react-native';

import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { mealPageUrl, toShareMessage } from '../mealMappers';
import type { Meal } from '../types';

/**
 * Header button on the Details screen: opens the system share sheet with the
 * recipe as plain text (see toShareMessage). Uses React Native's built-in
 * Share API, so no extra native module is needed.
 */
export function ShareRecipeButton({ meal }: { meal: Meal }) {
  const palette = useThemeColors();

  const share = async () => {
    try {
      await Share.share(
        {
          title: meal.name,
          message: toShareMessage(meal),
          url: mealPageUrl(meal.id), // iOS only; Android uses `message`
        },
        { dialogTitle: `Share ${meal.name}` },
      );
    } catch {
      Alert.alert('Couldn’t share', 'Please try again.');
    }
  };

  return (
    <Pressable
      onPress={share}
      accessibilityRole="button"
      accessibilityLabel={`Share ${meal.name}`}
      hitSlop={4}
      className="min-h-touch min-w-touch items-center justify-center rounded-full active:opacity-60"
    >
      <Icon name="share-2" size={22} color={palette.text} />
    </Pressable>
  );
}
