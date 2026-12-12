import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CategoriesScreen } from '../features/meals/screens/CategoriesScreen';
import { DetailsScreen } from '../features/meals/screens/DetailsScreen';
import { HomeScreen } from '../features/meals/screens/HomeScreen';
import { SearchScreen } from '../features/meals/screens/SearchScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

/** Home tab: recipe list → recipe details. */
export function HomeStack() {
  return (
    <Stack.Navigator initialRouteName="HomeList">
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        // HomeScreen draws its own brand header (greeting + search).
        options={{ title: 'Home', headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ title: 'All categories' }}
      />
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: 'Search recipes' }}
      />
    </Stack.Navigator>
  );
}
