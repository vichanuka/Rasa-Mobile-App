import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  selectIsLoggedIn,
  selectIsRestoringSession,
} from '../features/auth/authSlice';
import { restoreSession } from '../features/auth/authThunks';
import { CookingModeScreen } from '../features/meals/screens/CookingModeScreen';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { SplashScreen } from './SplashScreen';
import { useColorMode } from '../shared/theme/useThemeColors';
import { navigationThemeFor } from './theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level navigator:
 *  - splash while the saved session is checked (app start)
 *  - Auth flow when logged out, Main tabs when logged in
 *
 * Only one of Auth / Main exists at a time, so there is no way to go "back"
 * between them. When the login state changes, React Navigation swaps the
 * screen automatically – no manual navigate() call is needed.
 */
export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isRestoring = useAppSelector(selectIsRestoringSession);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const colorMode = useColorMode();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (isRestoring) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationThemeFor(colorMode)}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isLoggedIn ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="CookingMode"
              component={CookingModeScreen}
              // Covers the tab bar: one focused task, no distractions.
              options={{
                presentation: 'fullScreenModal',
                animation: 'slide_from_bottom',
              }}
            />
          </>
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
