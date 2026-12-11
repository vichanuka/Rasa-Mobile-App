import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DetailsScreen } from '../features/meals/screens/DetailsScreen';
import { HomeScreen } from '../features/meals/screens/HomeScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

/** Home tab: recipe list → recipe details. */
export function HomeStack() {
  return (
    <Stack.Navigator initialRouteName="HomeList">
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{ title: 'Rasa' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
