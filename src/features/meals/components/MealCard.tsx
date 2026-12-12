import { memo } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { Icon } from '../../../shared/components';
import { colors } from '../../../shared/theme/tokens';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { thumbnailUrl } from '../mealMappers';
import type { MealSummary } from '../types';

type MealCardProps = {
  meal: MealSummary;
  /** Shown under the name; the list endpoint doesn't return it, so Home passes it in. */
  category?: string;
  onPress: (meal: MealSummary) => void;
};

/**
 * Recipe card: photo, name and category, plus a favourite (heart) button.
 * Memoised so scrolling a long list doesn't re-render every card; only the
 * heart of the meal that changed re-renders when favourites change.
 */
export const MealCard = memo(function MealCardView({
  meal,
  category,
  onPress,
}: MealCardProps) {
  return (
    <Pressable
      onPress={() => onPress(meal)}
      accessibilityRole="button"
      accessibilityLabel={`${meal.name}${category ? `, ${category}` : ''}`}
      accessibilityHint="Opens the recipe"
      className="overflow-hidden rounded-lg border border-border bg-surface active:opacity-90 dark:border-border-dark dark:bg-surface-dark"
    >
      <Image
        source={{ uri: thumbnailUrl(meal.thumbnail, 'medium') }}
        accessibilityIgnoresInvertColors
        resizeMode="cover"
        className="aspect-[4/3] w-full bg-border dark:bg-border-dark"
      />

      <View className="flex-row items-center gap-sm p-md">
        <View className="flex-1 gap-xs">
          <Text
            numberOfLines={2}
            className="text-body font-semibold text-text dark:text-text-dark"
          >
            {meal.name}
          </Text>
          {category ? (
            <View className="flex-row items-center gap-xs">
              <Icon name="tag" size={14} color={colors.muted.DEFAULT} />
              <Text className="text-caption text-muted dark:text-muted-dark">
                {category}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Its own button, so tapping the heart doesn't also open the recipe */}
        <FavouriteButton meal={meal} category={category} />
      </View>
    </Pressable>
  );
});
