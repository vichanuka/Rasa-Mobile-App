import { Text } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { HomeStackScreenProps } from '../../../navigation/types';

// Placeholder – Step 4.5 loads the recipe for `mealId` from TheMealDB.
export function DetailsScreen({ route }: HomeStackScreenProps<'Details'>) {
  const { mealId } = route.params;

  return (
    <PlaceholderScreen name="Details" icon="book-open">
      <Text className="text-body text-text dark:text-text-dark">
        Received param mealId ={' '}
        <Text className="font-bold text-primary">{mealId}</Text>
      </Text>
    </PlaceholderScreen>
  );
}
