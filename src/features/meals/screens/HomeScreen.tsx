import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { LoadingState } from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard } from '../components/MealCard';
import { useGetCategoriesQuery, useGetMealsByCategoryQuery } from '../mealsApi';
import type { MealSummary } from '../types';

/**
 * Recipe list: category chips on top, meal cards below.
 * (Step 4.3 adds error / empty states and pull-to-refresh,
 *  Step 4.4 the responsive grid.)
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeList'>) {
  const insets = useSafeAreaInsets();
  const categoriesQuery = useGetCategoriesQuery();

  // Until the user picks one, show the first category from the API.
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);
  const selectedCategory =
    pickedCategory ?? categoriesQuery.data?.[0]?.name ?? null;

  // skipToken: don't request meals until we know which category to show.
  const mealsQuery = useGetMealsByCategoryQuery(selectedCategory ?? skipToken);

  // Only the id goes to Details – it loads its own data (brief requirement).
  const openMeal = useCallback(
    (meal: MealSummary) => navigation.navigate('Details', { mealId: meal.id }),
    [navigation],
  );

  if (categoriesQuery.isLoading) {
    return <LoadingState message="Loading categories…" />;
  }

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      {categoriesQuery.data && selectedCategory ? (
        <CategoryChips
          categories={categoriesQuery.data}
          selected={selectedCategory}
          onSelect={setPickedCategory}
        />
      ) : null}

      {mealsQuery.isFetching && !mealsQuery.data ? (
        <LoadingState message={`Loading ${selectedCategory ?? ''} recipes…`} />
      ) : (
        <FlatList
          data={mealsQuery.data ?? []}
          keyExtractor={meal => meal.id}
          renderItem={({ item }) => (
            <MealCard
              meal={item}
              category={selectedCategory ?? undefined}
              onPress={openMeal}
            />
          )}
          contentContainerClassName="gap-md px-lg pt-sm"
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
        />
      )}
    </View>
  );
}
