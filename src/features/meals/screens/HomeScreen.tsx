import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useState, type ReactNode } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import { useGridLayout } from '../../../shared/layout/grid';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { UpdatedLabel } from '../../offline/UpdatedLabel';
import { CategoryCircles } from '../components/CategoryCircles';
import { HomeHeader } from '../components/HomeHeader';
import { MealCard } from '../components/MealCard';
import { useGetCategoriesQuery, useGetMealsByCategoryQuery } from '../mealsApi';
import type { MealSummary } from '../types';

/**
 * Recipe list: category chips on top, meal cards below.
 *
 * Every request has three visible outcomes besides success:
 *  - loading  → spinner with a message
 *  - error    → what went wrong + "Try again"
 *  - empty    → a clear "nothing here" message
 * Pull down on the list to refresh. Cards form a responsive grid.
 */
export function HomeScreen({
  navigation,
  route,
}: HomeStackScreenProps<'HomeList'>) {
  const palette = useThemeColors();
  const insets = useSafeAreaInsets();
  // 1 column on phones, 2 on wide phones/small tablets, 3 on tablets.
  const { columns, itemWidth } = useGridLayout(
    spacing.lg,
    spacing.md,
    insets.left + insets.right,
  );
  const categoriesQuery = useGetCategoriesQuery();

  // The selected category lives in the route params, so both the row here
  // and the "See all" screen can set it. Until one is picked, show the first.
  const selectedCategory =
    route.params?.category ?? categoriesQuery.data?.[0]?.name ?? null;
  const selectCategory = useCallback(
    (category: string) => navigation.setParams({ category }),
    [navigation],
  );

  // skipToken: don't request meals until we know which category to show.
  const mealsQuery = useGetMealsByCategoryQuery(selectedCategory ?? skipToken);
  // `currentData` is only ever the SELECTED category's meals. (`data` would
  // keep showing the previous category while the new one loads.)
  const mealList = mealsQuery.currentData;
  const meals = mealList?.meals;

  // Search box text. UI only for now: it isn't used to filter recipes yet.
  const [searchText, setSearchText] = useState('');

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const refreshMeals = mealsQuery.refetch;
  const refreshCategories = categoriesQuery.refetch;
  const onPullToRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await Promise.all([refreshCategories(), refreshMeals()]);
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refreshCategories, refreshMeals]);

  // Only the id goes to Details – it loads its own data (brief requirement).
  const openMeal = useCallback(
    (meal: MealSummary) => navigation.navigate('Details', { mealId: meal.id }),
    [navigation],
  );

  // Every state (loading, error, empty, list) sits under the same header.
  const page = (content: ReactNode) => (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <HomeHeader searchText={searchText} onSearchTextChange={setSearchText} />
      {content}
    </View>
  );

  /* ----------------------------- Categories ----------------------------- */

  if (categoriesQuery.isLoading) {
    return page(<LoadingState message="Loading categories…" />);
  }

  if (!categoriesQuery.data) {
    const { title, message } = describeLoadError(
      categoriesQuery.error,
      'recipe categories',
    );
    return page(
      <ErrorState
        title={title}
        message={message}
        onRetry={categoriesQuery.refetch}
      />,
    );
  }

  if (categoriesQuery.data.length === 0 || !selectedCategory) {
    return page(
      <EmptyState
        icon="book-open"
        title="No recipes available"
        message="TheMealDB didn’t return any categories. Pull down or try again later."
        actionLabel="Try again"
        onAction={categoriesQuery.refetch}
      />,
    );
  }

  /* -------------------------------- Meals -------------------------------- */

  const renderMeals = () => {
    if (meals === undefined && mealsQuery.isFetching) {
      return <LoadingState message={`Loading ${selectedCategory} recipes…`} />;
    }

    if (meals === undefined && mealsQuery.isError) {
      const { title, message } = describeLoadError(mealsQuery.error, 'recipes');
      return (
        <ErrorState title={title} message={message} onRetry={refreshMeals} />
      );
    }

    return (
      <FlatList
        // FlatList can't change numColumns on the fly; a new key remounts it.
        key={`grid-${columns}`}
        numColumns={columns}
        // Gap between cards in a row (only allowed when there are 2+ columns).
        columnWrapperStyle={columns > 1 ? { gap: spacing.md } : undefined}
        data={meals ?? []}
        keyExtractor={meal => meal.id}
        // "Updated 14:05" – or "· saved copy" when shown from the offline cache.
        ListHeaderComponent={
          mealList && mealList.meals.length > 0 ? (
            <UpdatedLabel
              updatedAt={mealList.updatedAt}
              fromCache={mealList.fromCache}
            />
          ) : undefined
        }
        renderItem={({ item }) => (
          // Fixed width, so a half-empty last row keeps the same card size.
          <View style={{ width: itemWidth }}>
            <MealCard
              meal={item}
              category={selectedCategory}
              onPress={openMeal}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title={`No ${selectedCategory} recipes yet`}
            message="Try another category above."
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={onPullToRefresh}
            colors={[palette.primary]} // Android spinner
            tintColor={palette.primary} // iOS spinner
          />
        }
        // flex-grow lets the empty state centre itself in the free space.
        contentContainerClassName="flex-grow gap-md pt-sm"
        contentContainerStyle={{
          paddingLeft: spacing.lg + insets.left,
          paddingRight: spacing.lg + insets.right,
          paddingBottom: insets.bottom + spacing.lg,
        }}
      />
    );
  };

  return page(
    <>
      <CategoryCircles
        categories={categoriesQuery.data}
        selected={selectedCategory}
        onSelect={selectCategory}
        onSeeAll={() =>
          navigation.navigate('Categories', { selected: selectedCategory })
        }
      />
      {renderMeals()}
    </>,
  );
}
