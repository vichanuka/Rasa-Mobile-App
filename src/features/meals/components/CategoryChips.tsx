import { FlatList, Pressable, Text } from 'react-native';

import type { Category } from '../types';

type CategoryChipsProps = {
  categories: Category[];
  selected: string;
  onSelect: (categoryName: string) => void;
};

/** Horizontally scrolling row of category filters; the selected one is filled. */
export function CategoryChips({
  categories,
  selected,
  onSelect,
}: CategoryChipsProps) {
  return (
    <FlatList
      horizontal
      data={categories}
      keyExtractor={category => category.id}
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-sm px-lg py-sm"
      renderItem={({ item }) => {
        const isSelected = item.name === selected;
        return (
          <Pressable
            onPress={() => onSelect(item.name)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${item.name} recipes`}
            className={`min-h-touch justify-center rounded-full border px-lg active:opacity-80 ${
              isSelected
                ? 'border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark'
                : 'border-border bg-surface dark:border-border-dark dark:bg-surface-dark'
            }`}
          >
            <Text
              className={`text-label font-semibold ${
                isSelected ? 'text-onPrimary' : 'text-text dark:text-text-dark'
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
