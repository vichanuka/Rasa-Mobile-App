import { ActivityIndicator, Text, View } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';
import { colors } from '../../../shared/theme/tokens';
import { useGetCategoriesQuery } from '../mealsApi';

// Placeholder – the real recipe list is built in Step 4.2.
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeList'>) {
  // TEMPORARY (Step 4.1): proves the TheMealDB API layer works.
  const {
    data: categories,
    isLoading,
    isError,
    refetch,
  } = useGetCategoriesQuery();

  return (
    <PlaceholderScreen name="Home" icon="home">
      <View className="w-full gap-sm">
        <Text className="text-label font-semibold text-text dark:text-text-dark">
          Categories from TheMealDB:
        </Text>
        {isLoading ? (
          <ActivityIndicator color={colors.primary.DEFAULT} />
        ) : isError ? (
          <Button
            title="Failed – retry"
            variant="secondary"
            onPress={refetch}
          />
        ) : (
          <Text className="text-body text-muted dark:text-muted-dark">
            {categories?.map(category => category.name).join(', ')}
          </Text>
        )}
      </View>
      <View className="w-full">
        <Button
          title="Open recipe 52772"
          icon="book-open"
          onPress={() => navigation.navigate('Details', { mealId: '52772' })}
        />
      </View>
    </PlaceholderScreen>
  );
}
