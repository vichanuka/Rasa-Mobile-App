import { Pressable } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { mealsApi } from '../../meals/mealsApi';
import type { MealSummary } from '../../meals/types';
import { favouriteToggled, selectIsFavourite } from '../favouritesSlice';

type FavouriteButtonProps = {
  meal: MealSummary;
  /** Saved with the favourite so the Favourites tab can show it offline. */
  category?: string | null;
  /** 'card' = compact (meal cards), 'large' = outlined (Details screen). */
  variant?: 'card' | 'large';
};

/**
 * Heart button that adds/removes a meal from favourites.
 * Reads and updates the store itself, so every heart for the same meal
 * (list card, details screen, favourites tab) always shows the same state.
 *
 * Feather has no filled heart, so "saved" = red icon on a light red circle.
 */
export function FavouriteButton({
  meal,
  category,
  variant = 'card',
}: FavouriteButtonProps) {
  const palette = useThemeColors();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, meal.id),
  );
  const prefetchRecipe = mealsApi.usePrefetch('getMealById');

  const toggle = () => {
    if (!isFavourite) {
      // Download the full recipe now, so it is saved to disk and opens
      // offline later ("all favourites available offline").
      prefetchRecipe(meal.id);
    }
    dispatch(favouriteToggled({ ...meal, category }));
  };

  const shape =
    variant === 'large'
      ? `border ${
          isFavourite
            ? 'border-danger bg-danger/10 dark:border-danger-dark'
            : 'border-border bg-surface dark:border-border-dark dark:bg-surface-dark'
        }`
      : isFavourite
      ? 'bg-danger/10'
      : 'active:bg-border dark:active:bg-border-dark';

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite
          ? `Remove ${meal.name} from favourites`
          : `Add ${meal.name} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}
      hitSlop={4}
      className={`min-h-touch min-w-touch items-center justify-center rounded-full ${shape}`}
    >
      <Icon
        name="heart"
        size={variant === 'large' ? 24 : 22}
        color={isFavourite ? palette.danger : palette.muted}
      />
    </Pressable>
  );
}
