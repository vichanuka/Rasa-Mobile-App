import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import type { MealSummary } from '../types';
import { MealImage } from './MealImage';

type MealCardProps = {
  meal: MealSummary;
  /** Shown under the name; the list endpoint doesn't return it, so Home passes it in. */
  category?: string;
  onPress: (meal: MealSummary) => void;
  /**
   * 'banner' (default): wide 2.5 : 1 photo, for full-width cards.
   * 'tile': 4 : 3 photo, for narrow cards (2 per row on phones).
   */
  variant?: 'banner' | 'tile';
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
  variant = 'banner',
}: MealCardProps) {
  const palette = useThemeColors();
  return (
    <Pressable
      onPress={() => onPress(meal)}
      accessibilityRole="button"
      accessibilityLabel={`${meal.name}${category ? `, ${category}` : ''}`}
      accessibilityHint="Opens the recipe"
      className="overflow-hidden rounded-lg border border-border bg-surface active:opacity-90 dark:border-border-dark dark:bg-surface-dark"
    >
      <MealImage
        uri={meal.thumbnail}
        size="medium"
        // Banner: 2.5 : 1, never taller than 172 dp (big screens).
        // Tile: 4 : 3, so a half-width card's photo isn't a thin strip.
        className={
          variant === 'tile'
            ? 'aspect-[4/3] w-full'
            : 'aspect-[5/2] max-h-[172px] w-full'
        }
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
              <Icon name="tag" size={14} color={palette.muted} />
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
