import { FlatList, Pressable, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import { ErrorState, LoadingState } from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { CategoryImage } from '../components/CategoryImage';
import { ALL_CATEGORY, isAllCategory } from '../mealMappers';
import { useGetCategoriesQuery } from '../mealsApi';

const CIRCLE_SIZE = 80;
/** Each grid cell is at least this wide; more columns on wider screens. */
const MIN_CELL_WIDTH = 104;

/**
 * "See all": every TheMealDB category in a grid. Picking one goes back to
 * Home with that category selected. Uses the categories already loaded by
 * Home (RTK Query cache), so it opens instantly – also offline.
 */
export function CategoriesScreen({
  navigation,
  route,
}: HomeStackScreenProps<'Categories'>) {
  const selected = route.params?.selected;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const categoriesQuery = useGetCategoriesQuery();

  const available = width - insets.left - insets.right - spacing.lg * 2;
  const columns = Math.max(3, Math.floor(available / MIN_CELL_WIDTH));

  if (categoriesQuery.isLoading) {
    return <LoadingState message="Loading categories…" />;
  }

  if (!categoriesQuery.data) {
    const { title, message } = describeLoadError(
      categoriesQuery.error,
      'recipe categories',
    );
    return (
      <ErrorState
        title={title}
        message={message}
        onRetry={categoriesQuery.refetch}
      />
    );
  }

  return (
    <FlatList
      // FlatList can't change numColumns on the fly; a new key remounts it.
      key={`categories-${columns}`}
      numColumns={columns}
      // "All" first, then TheMealDB's categories.
      data={[ALL_CATEGORY, ...categoriesQuery.data]}
      keyExtractor={category => category.id}
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="flex-grow gap-lg pt-lg"
      contentContainerStyle={{
        paddingLeft: insets.left + spacing.lg,
        paddingRight: insets.right + spacing.lg,
        paddingBottom: insets.bottom + spacing.xl,
      }}
      renderItem={({ item }) => {
        const isSelected = item.name === selected;
        return (
          <Pressable
            onPress={() =>
              navigation.popTo('HomeList', { category: item.name })
            }
            accessibilityRole="button"
            accessibilityLabel={`${item.name} recipes`}
            accessibilityState={{ selected: isSelected }}
            className="items-center gap-sm active:opacity-80"
            style={{ width: `${100 / columns}%` }}
          >
            <CategoryImage
              uri={item.thumbnail}
              size={CIRCLE_SIZE}
              selected={isSelected}
              icon={isAllCategory(item.name) ? 'grid' : undefined}
            />
            <Text
              numberOfLines={1}
              className={`text-label ${
                isSelected
                  ? 'font-bold text-primary dark:text-primary-dark'
                  : 'text-text dark:text-text-dark'
              }`}
            >
              {item.name}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}
