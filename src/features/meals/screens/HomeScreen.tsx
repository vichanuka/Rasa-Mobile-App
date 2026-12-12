import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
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
import { useIsOffline } from '../../offline/networkStatus';
import { UpdatedLabel } from '../../offline/UpdatedLabel';
import { CategoryCircles } from '../components/CategoryCircles';
import { HomeHeader } from '../components/HomeHeader';
import {
  LoadMoreFooter,
  type LoadMoreState,
} from '../components/LoadMoreFooter';
import { MealCard } from '../components/MealCard';
import { ALL_CATEGORY, isAllCategory } from '../mealMappers';
import {
  combineMealPages,
  useGetAllMealsPagesInfiniteQuery,
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
} from '../mealsApi';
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
  // and the "See all" screen can set it. Until one is picked: "All".
  const selectedCategory = route.params?.category ?? ALL_CATEGORY.name;
  const showAll = isAllCategory(selectedCategory);
  const selectCategory = useCallback(
    (category: string) => navigation.setParams({ category }),
    [navigation],
  );

  const isOffline = useIsOffline();
  // "All" loads 3 categories at a time; it needs the category names first.
  const categoryNames = useMemo(
    () => categoriesQuery.data?.map(category => category.name),
    [categoriesQuery.data],
  );

  // Exactly one of these runs: "All" (in batches as you scroll), or one
  // category. skipToken = don't request.
  const allMealsQuery = useGetAllMealsPagesInfiniteQuery(
    showAll && categoryNames?.length ? categoryNames : skipToken,
  );
  const categoryMealsQuery = useGetMealsByCategoryQuery(
    showAll ? skipToken : selectedCategory,
  );
  const mealsQuery = showAll ? allMealsQuery : categoryMealsQuery;
  // `currentData` is only ever the SELECTED category's meals. (`data` would
  // keep showing the previous category while the new one loads.)
  const allPages = allMealsQuery.currentData?.pages;
  const allMealList = useMemo(
    () => (allPages ? combineMealPages(allPages) : undefined),
    [allPages],
  );
  const mealList = showAll ? allMealList : categoryMealsQuery.currentData;
  const meals = mealList?.meals;

  // "All": load the next batch when the user nears the end of the list –
  // never twice at once, and not again after a failure (the footer offers
  // "Try again" instead, so a broken connection isn't retried in a loop).
  const {
    hasNextPage,
    isFetching: isFetchingAll,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = allMealsQuery;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingAll) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingAll, fetchNextPage]);
  const onEndReached = useCallback(() => {
    if (!isFetchNextPageError) {
      loadMore();
    }
  }, [isFetchNextPageError, loadMore]);

  let footerState: LoadMoreState | null = null;
  if (showAll && meals !== undefined && meals.length > 0) {
    if (isFetchingNextPage) {
      footerState = 'loading';
    } else if (isFetchNextPageError) {
      footerState = isOffline ? 'offline' : 'error';
    } else {
      footerState = hasNextPage ? 'more' : 'end';
    }
  }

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
      <HomeHeader onSearchPress={() => navigation.navigate('Search')} />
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

  if (categoriesQuery.data.length === 0) {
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
      return (
        <LoadingState
          message={
            showAll
              ? 'Loading recipes from every category…'
              : `Loading ${selectedCategory} recipes…`
          }
        />
      );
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
        testID="meal-list"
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
              // Each meal carries its own category (needed for "All").
              category={item.category}
              onPress={openMeal}
            />
          </View>
        )}
        ListFooterComponent={
          footerState ? (
            <LoadMoreFooter state={footerState} onLoadMore={loadMore} />
          ) : undefined
        }
        // "All": fetch the next 3 categories when half a screen from the end.
        onEndReached={showAll ? onEndReached : undefined}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title={
              showAll ? 'No recipes yet' : `No ${selectedCategory} recipes yet`
            }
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
        // "All" first, then TheMealDB's categories.
        categories={[ALL_CATEGORY, ...categoriesQuery.data]}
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
