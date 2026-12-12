import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { DetailsScreen } from '../features/meals/screens/DetailsScreen';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

/** Favourites tab: saved list → recipe details (the same Details screen as Home). */
export function FavouritesStack() {
  return (
    <Stack.Navigator initialRouteName="FavouritesList">
      <Stack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
