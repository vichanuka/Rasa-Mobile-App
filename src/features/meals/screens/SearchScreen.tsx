import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useState } from 'react';

import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import {
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  SearchBar,
} from '../../../shared/components';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useHeaderOffset } from '../../../shared/hooks/useHeaderOffset';
import { useGridLayout } from '../../../shared/layout/grid';
import { spacing } from '../../../shared/theme/tokens';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { UpdatedLabel } from '../../offline/UpdatedLabel';
import { MealCard } from '../components/MealCard';
import { normaliseSearchTerm } from '../mealMappers';
import { useSearchMealsQuery } from '../mealsApi';
import type { MealSummary } from '../types';

/** Searches start from this many characters (1 letter matches far too much). */
const MIN_SEARCH_LENGTH = 2;
/** Wait this long after the last keypress before searching. */
const SEARCH_DELAY_MS = 400;

// Each returns plenty of recipes (TheMealDB search.php matches recipe NAMES –
// e.g. "pasta" only finds 1, so it isn't suggested).
export const POPULAR_SEARCHES = [
  'Chicken',
  'Curry',
  'Soup',
  'Salad',
  'Cake',
  'Pie',
];

/**
 * Recipe search (TheMealDB search.php – by recipe name).
 *  - searches as you type, 400 ms after you pause, from 2 characters
 *  - empty box → a prompt and popular searches
 *  - loading / error (with retry) / no results states
 *  - offline: earlier searches come from the disk cache ("saved copy")
 * Results use the same card grid as Home; tapping one opens Details (id only).
 */
export function SearchScreen({ navigation }: HomeStackScreenProps<'Search'>) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderOffset();
  const palette = useThemeColors();
  const { columns, itemWidth } = useGridLayout(
    spacing.lg,
    spacing.md,
    insets.left + insets.right,
  );

  const [searchText, setSearchText] = useState('');
  const term = normaliseSearchTerm(
    useDebouncedValue(searchText, SEARCH_DELAY_MS),
  );
  const canSearch = term.length >= MIN_SEARCH_LENGTH;

  const searchQuery = useSearchMealsQuery(canSearch ? term : skipToken);
  // Only results for the CURRENT term (never the previous search's).
  const results = searchQuery.currentData;

  const openMeal = useCallback(
    (meal: MealSummary) => navigation.navigate('Details', { mealId: meal.id }),
    [navigation],
  );

  const sidePadding = {
    paddingLeft: insets.left + spacing.lg,
    paddingRight: insets.right + spacing.lg,
  };

  const renderBody = () => {
    if (!canSearch) {
      return (
        // Scrollable so a tap/drag outside the box closes the keyboard, while
        // taps on the suggestions still work.
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerClassName="gap-lg pt-lg"
          contentContainerStyle={[
            sidePadding,
            { paddingBottom: insets.bottom + spacing.lg },
          ]}
        >
          <View className="gap-xs">
            <Text
              accessibilityRole="header"
              className="text-title font-bold text-text dark:text-text-dark"
            >
              Find your next meal
            </Text>
            <Text className="text-body text-muted dark:text-muted-dark">
              Search by recipe name, e.g. “curry” or “pie”.
            </Text>
          </View>

          <View className="gap-sm">
            <Text className="text-label font-semibold text-muted dark:text-muted-dark">
              Popular searches
            </Text>
            <View className="flex-row flex-wrap gap-sm">
              {POPULAR_SEARCHES.map(suggestion => (
                <Pressable
                  key={suggestion}
                  onPress={() => setSearchText(suggestion)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search for ${suggestion}`}
                  className="min-h-touch flex-row items-center gap-xs rounded-full border border-border bg-surface px-lg active:opacity-80 dark:border-border-dark dark:bg-surface-dark"
                >
                  <Icon name="trending-up" size={16} color={palette.primary} />
                  <Text className="text-label font-semibold text-text dark:text-text-dark">
                    {suggestion}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      );
    }

    if (results === undefined && searchQuery.isFetching) {
      return <LoadingState message={`Searching for “${term}”…`} />;
    }

    if (results === undefined && searchQuery.isError) {
      const { title, message } = describeLoadError(
        searchQuery.error,
        'recipes',
      );
      return (
        <ErrorState
          title={title}
          message={message}
          onRetry={searchQuery.refetch}
        />
      );
    }

    const meals = results?.meals ?? [];
    return (
      <FlatList
        // FlatList can't change numColumns on the fly; a new key remounts it.
        key={`results-${columns}`}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: spacing.md } : undefined}
        data={meals}
        keyExtractor={meal => meal.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          meals.length > 0 && results ? (
            <View className="flex-row flex-wrap items-center justify-between gap-sm">
              <Text className="text-label text-muted dark:text-muted-dark">
                {meals.length === 1 ? '1 recipe' : `${meals.length} recipes`}
              </Text>
              {results.fromCache ? (
                <UpdatedLabel updatedAt={results.updatedAt} fromCache />
              ) : null}
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={{ width: itemWidth }}>
            <MealCard meal={item} category={item.category} onPress={openMeal} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title={`No recipes for “${term}”`}
            message="Check the spelling, or try another dish like “pasta”."
          />
        }
        // flex-grow lets the empty state centre itself in the free space.
        contentContainerClassName="flex-grow gap-md pt-sm"
        contentContainerStyle={[
          sidePadding,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
      />
    );
  };

  return (
    // Results scroll above the keyboard instead of hiding behind it
    // (edge-to-edge Android doesn't resize the window; this screen has a header).
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      className="flex-1 bg-background dark:bg-background-dark"
    >
      <View className="pb-sm pt-md" style={sidePadding}>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search recipes…"
          accessibilityLabel="Search recipes"
          autoFocus
        />
      </View>
      {renderBody()}
    </KeyboardAvoidingView>
  );
}
