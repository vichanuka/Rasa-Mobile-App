import { useCallback } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppSelector } from '../../../app/hooks';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { EmptyState } from '../../../shared/components';
import { useGridLayout } from '../../../shared/layout/grid';
import { spacing } from '../../../shared/theme/tokens';
import { MealCard } from '../../meals/components/MealCard';
import type { MealSummary } from '../../meals/types';
import { selectFavourites } from '../favouritesSlice';

/**
 * Saved recipes, newest first. Everything shown comes from the favourites
 * slice (no API call), so this tab also works offline.
 * Tap the heart on a card to remove it; tap the card to open the recipe.
 */
export function FavouritesScreen({
  navigation,
}: FavouritesStackScreenProps<'FavouritesList'>) {
  const favourites = useAppSelector(selectFavourites);
  const insets = useSafeAreaInsets();
  // At least 2 per row (compact tiles); 3 on tablets.
  const { columns, itemWidth } = useGridLayout(
    spacing.lg,
    spacing.md,
    insets.left + insets.right,
    2,
  );

  const openMeal = useCallback(
    (meal: MealSummary) => navigation.navigate('Details', { mealId: meal.id }),
    [navigation],
  );

  if (favourites.length === 0) {
    return (
      <View className="flex-1 bg-background dark:bg-background-dark">
        <EmptyState
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any recipe to save it here."
          actionLabel="Browse recipes"
          onAction={() =>
            navigation.navigate('HomeTab', { screen: 'HomeList' })
          }
        />
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background dark:bg-background-dark"
      key={`grid-${columns}`}
      numColumns={columns}
      columnWrapperStyle={columns > 1 ? { gap: spacing.md } : undefined}
      data={favourites}
      keyExtractor={meal => meal.id}
      ListHeaderComponent={
        <Text className="text-label text-muted dark:text-muted-dark">
          {favourites.length === 1
            ? '1 saved recipe'
            : `${favourites.length} saved recipes`}
        </Text>
      }
      renderItem={({ item }) => (
        <View style={{ width: itemWidth }}>
          <MealCard
            meal={item}
            category={item.category ?? undefined}
            onPress={openMeal}
            variant="tile"
          />
        </View>
      )}
      contentContainerClassName="gap-md pt-md"
      contentContainerStyle={{
        paddingLeft: spacing.lg + insets.left,
        paddingRight: spacing.lg + insets.right,
        paddingBottom: insets.bottom + spacing.lg,
      }}
    />
  );
}
