import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { spacing } from '../../../shared/theme/tokens';
import { isAllCategory } from '../mealMappers';
import type { Category } from '../types';
import { CategoryImage } from './CategoryImage';

type CategoryCirclesProps = {
  categories: Category[];
  selected: string;
  onSelect: (categoryName: string) => void;
  onSeeAll: () => void;
};

const CIRCLE_SIZE = 64;
/** Width of one item (circle + label); wider than the 48 dp touch minimum. */
const ITEM_WIDTH = 76;
const ITEM_GAP = spacing.sm;

/**
 * "Category" heading with "See all", then a sideways-scrolling row of round
 * category pictures. The selected category has an orange ring and bold label,
 * and is scrolled into view when it changes (e.g. picked on "See all").
 */
export function CategoryCircles({
  categories,
  selected,
  onSelect,
  onSeeAll,
}: CategoryCirclesProps) {
  const rowRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const selectedIndex = categories.findIndex(c => c.name === selected);

  useEffect(() => {
    if (selectedIndex < 0) {
      return;
    }
    // Leave two items visible before the selected one.
    const x = Math.max(0, (selectedIndex - 2) * (ITEM_WIDTH + ITEM_GAP));
    rowRef.current?.scrollTo({ x, animated: true });
  }, [selectedIndex]);

  return (
    <View className="gap-xs pt-sm">
      <View className="flex-row items-center justify-between pl-lg pr-sm">
        <Text
          accessibilityRole="header"
          className="text-title font-bold text-text dark:text-text-dark"
        >
          Category
        </Text>
        <Pressable
          onPress={onSeeAll}
          accessibilityRole="button"
          accessibilityLabel="See all categories"
          className="min-h-touch justify-center px-sm"
        >
          <Text className="text-label font-semibold text-primary dark:text-primary-dark">
            See all
          </Text>
        </Pressable>
      </View>

      <ScrollView
        ref={rowRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-sm px-lg pb-sm"
      >
        {categories.map(category => {
          const isSelected = category.name === selected;
          return (
            <Pressable
              key={category.id}
              onPress={() => onSelect(category.name)}
              accessibilityRole="button"
              accessibilityLabel={`${category.name} recipes`}
              accessibilityState={{ selected: isSelected }}
              className="items-center gap-xs active:opacity-80"
              style={{ width: ITEM_WIDTH }}
            >
              <CategoryImage
                uri={category.thumbnail}
                size={CIRCLE_SIZE}
                selected={isSelected}
                icon={isAllCategory(category.name) ? 'grid' : undefined}
              />
              <Text
                numberOfLines={1}
                className={`text-caption ${
                  isSelected
                    ? 'font-bold text-primary dark:text-primary-dark'
                    : 'text-text dark:text-text-dark'
                }`}
              >
                {category.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
