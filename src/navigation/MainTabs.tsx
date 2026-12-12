import {
  BottomTabBar,
  type BottomTabBarProps,
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import type { RouteProp } from '@react-navigation/native';
import { useCallback } from 'react';
import { View } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { selectFavouriteCount } from '../features/favourites/favouritesSlice';
import { OfflineBanner } from '../features/offline/OfflineBanner';
import { ProfileScreen } from '../features/settings/screens/ProfileScreen';
import { Icon, type IconName } from '../shared/components';
import { useThemeColors } from '../shared/theme/useThemeColors';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import { SurpriseStack } from './SurpriseStack';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, IconName> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  SurpriseTab: 'shuffle',
  ProfileTab: 'user',
};

// Defined outside the component so the icon renderer isn't re-created on every render.
const renderTabIcon =
  (name: keyof MainTabParamList): BottomTabNavigationOptions['tabBarIcon'] =>
  ({ color, size }) =>
    <Icon name={tabIcons[name]} color={color} size={size} />;

// The offline banner sits just above the tab bar, so it shows on every
// logged-in screen (including Details) without covering any header.
const renderTabBar = (props: BottomTabBarProps) => (
  <View>
    <OfflineBanner />
    <BottomTabBar {...props} />
  </View>
);

/** Bottom tabs shown to a logged-in user. */
export function MainTabs() {
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const palette = useThemeColors();

  // Tab colours follow the light/dark theme.
  const screenOptions = useCallback(
    ({
      route,
    }: {
      route: RouteProp<MainTabParamList>;
    }): BottomTabNavigationOptions => ({
      tabBarActiveTintColor: palette.primary,
      tabBarInactiveTintColor: palette.muted,
      tabBarIcon: renderTabIcon(route.name),
      // Hide the tab bar while typing, so it never sits on top of the keyboard.
      tabBarHideOnKeyboard: true,
    }),
    [palette],
  );

  return (
    <Tab.Navigator screenOptions={screenOptions} tabBar={renderTabBar}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        // HomeStack draws its own header (it changes between list and details).
        options={{ title: 'Home', headerShown: false }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{
          title: 'Favourites',
          headerShown: false, // FavouritesStack draws its own header
          // Small number on the tab icon; hidden when there are none.
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: { backgroundColor: palette.primary },
        }}
      />
      <Tab.Screen
        name="SurpriseTab"
        component={SurpriseStack}
        options={{ title: 'Surprise', headerShown: false }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
