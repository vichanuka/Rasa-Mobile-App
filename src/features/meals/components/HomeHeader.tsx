import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppSelector } from '../../../app/hooks';
import { Avatar, Icon } from '../../../shared/components';
import { spacing, touchTarget } from '../../../shared/theme/tokens';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { selectCurrentUser } from '../../auth/authSlice';

type HomeHeaderProps = {
  /** Opens the Search screen. */
  onSearchPress: () => void;
};

const AVATAR_SIZE = 40;
/** Soft circle drawn behind the avatar (decoration only). */
const GLOW_SIZE = 76;
/** The search pill hangs half below the orange area. */
const SEARCH_OVERLAP = touchTarget / 2;

/**
 * Brand header on Home:
 *  - "Hello, {name}!" greeting, with the user's avatar (opens Profile) on the right
 *  - a search pill overlapping the header's bottom edge
 * It runs up under the status bar, so the status bar icons are white while
 * Home is on screen.
 */
export function HomeHeader({ onSearchPress }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const user = useAppSelector(selectCurrentUser);
  const palette = useThemeColors();

  // White status bar icons on the orange header – only while Home is focused,
  // so Details / other tabs get their normal status bar back.
  useFocusEffect(
    useCallback(() => {
      const entry = StatusBar.pushStackEntry({ barStyle: 'light-content' });
      return () => StatusBar.popStackEntry(entry);
    }, []),
  );

  const sidePadding = {
    paddingLeft: insets.left + spacing.lg,
    paddingRight: insets.right + spacing.lg,
  };
  // Centre of the avatar, measured from the header's top-right corner.
  const avatarCentreTop = insets.top + spacing.sm + touchTarget / 2;
  const avatarCentreRight = insets.right + spacing.lg + touchTarget / 2;

  return (
    <View>
      <View
        className="overflow-hidden bg-primary"
        // Safe-area insets are only known at runtime, so they stay as a style.
        style={[
          sidePadding,
          {
            paddingTop: insets.top + spacing.sm,
            paddingBottom: spacing.xl + SEARCH_OVERLAP,
          },
        ]}
      >
        {/* Decorative circle behind the avatar */}
        <View
          pointerEvents="none"
          className="absolute rounded-full bg-onPrimary/10"
          style={{
            width: GLOW_SIZE,
            height: GLOW_SIZE,
            top: avatarCentreTop - GLOW_SIZE / 2,
            right: avatarCentreRight - GLOW_SIZE / 2,
          }}
        />

        {/* Greeting + avatar */}
        <View className="flex-row items-center gap-md">
          <View className="flex-1">
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              className="text-title font-bold text-onPrimary"
            >
              {user ? `Hello, ${user.firstName}!` : 'Hello!'}
            </Text>
            <Text numberOfLines={1} className="text-label text-onPrimary/80">
              Check amazing recipes today
            </Text>
          </View>

          {user ? (
            <Pressable
              onPress={() =>
                navigation.navigate('Main', { screen: 'ProfileTab' })
              }
              accessibilityRole="button"
              accessibilityLabel="Open your profile"
              className="min-h-touch min-w-touch items-center justify-center"
            >
              {/* White ring so the photo stands out on the orange */}
              <View className="rounded-full border-2 border-onPrimary">
                <Avatar
                  name={`${user.firstName} ${user.lastName}`}
                  imageUrl={user.image}
                  size={AVATAR_SIZE}
                />
              </View>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Search pill, half over the orange. Looks like a search box, but it's
          a button: typing happens on the Search screen, which has room for
          the results. */}
      <View
        className="pb-sm"
        style={[sidePadding, { marginTop: -SEARCH_OVERLAP }]}
      >
        <View
          className="rounded-full bg-surface dark:bg-surface-dark"
          style={styles.shadow}
        >
          <Pressable
            onPress={onSearchPress}
            accessibilityRole="button"
            accessibilityLabel="Search recipes"
            className="min-h-touch flex-row items-center gap-sm rounded-full px-lg active:opacity-80"
          >
            <Icon name="search" size={20} color={palette.primary} />
            <Text className="text-body text-muted dark:text-muted-dark">
              Search any recipe…
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Soft lift so the pill reads as floating over the header (both platforms).
  shadow: { boxShadow: '0px 4px 12px rgba(43, 35, 33, 0.15)' },
});
