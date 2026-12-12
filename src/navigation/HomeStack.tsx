import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  UserAvatarButton,
  UserGreetingTitle,
} from '../features/auth/components/UserGreeting';
import { DetailsScreen } from '../features/meals/screens/DetailsScreen';
import { HomeScreen } from '../features/meals/screens/HomeScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

// Defined outside the component so they aren't re-created on every render.
const renderGreeting = () => <UserGreetingTitle />;
const renderAvatar = () => <UserAvatarButton />;

/** Home tab: recipe list → recipe details. */
export function HomeStack() {
  return (
    <Stack.Navigator initialRouteName="HomeList">
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{
          title: 'Rasa',
          headerTitle: renderGreeting,
          headerRight: renderAvatar,
        }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
