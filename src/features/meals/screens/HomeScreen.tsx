import { View } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';

// Placeholder – the real recipe list is built in Step 4.2.
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeList'>) {
  return (
    <PlaceholderScreen name="Home" icon="home">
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
