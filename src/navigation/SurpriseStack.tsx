import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DetailsScreen } from '../features/meals/screens/DetailsScreen';
import { SurpriseScreen } from '../features/meals/screens/SurpriseScreen';
import type { SurpriseStackParamList } from './types';

const Stack = createNativeStackNavigator<SurpriseStackParamList>();

/** Surprise tab: random recipe → recipe details (the same Details screen as Home). */
export function SurpriseStack() {
  return (
    <Stack.Navigator initialRouteName="SurpriseHome">
      <Stack.Screen
        name="SurpriseHome"
        component={SurpriseScreen}
        // The screen draws its own "Feeling hungry?" heading.
        options={{ title: 'Surprise me', headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
