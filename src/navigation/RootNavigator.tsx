import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppSelector } from '../app/hooks';
import { selectIsLoggedIn } from '../features/auth/authSlice';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { lightNavigationTheme } from './theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level navigator: shows the Auth flow when logged out and the Main tabs
 * when logged in.
 *
 * Only one of the two screens exists at a time, so there is no way to go
 * "back" from Main into Login (or the other way). When the login state
 * changes, React Navigation swaps the screen automatically – no manual
 * navigate() call is needed.
 */
export function RootNavigator() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  return (
    <NavigationContainer theme={lightNavigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isLoggedIn ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthStack}
            // Logging out feels like going "back", not forward.
            options={{ animationTypeForReplace: 'pop' }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
