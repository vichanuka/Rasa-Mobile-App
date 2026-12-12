import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  Avatar,
  Button,
  Icon,
  type IconName,
} from '../../../shared/components';
import { colors } from '../../../shared/theme/tokens';
import { selectCurrentUser } from '../../auth/authSlice';
import { logout } from '../../auth/authThunks';

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View className="min-h-touch flex-row items-center gap-md px-lg py-md">
      <Icon name={icon} size={20} color={colors.muted.DEFAULT} />
      <View className="flex-1">
        <Text className="text-caption text-muted dark:text-muted-dark">
          {label}
        </Text>
        <Text
          numberOfLines={1}
          className="text-body text-text dark:text-text-dark"
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

/** The logged-in user's details and logout. The theme toggle is added in Step 7.1. */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // While logging out, the navigator swaps this screen away; nothing to show.
  if (!user) {
    return null;
  }

  const fullName = `${user.firstName} ${user.lastName}`;

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will need to log in again to use Rasa.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          setIsLoggingOut(true);
          dispatch(logout());
        },
      },
    ]);

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-xl p-lg"
    >
      {/* Identity */}
      <View className="items-center gap-sm pt-lg">
        <Avatar name={fullName} imageUrl={user.image} size={96} />
        <Text className="text-heading font-bold text-text dark:text-text-dark">
          {fullName}
        </Text>
        <Text className="text-body text-muted dark:text-muted-dark">
          @{user.username}
        </Text>
      </View>

      {/* Account details */}
      <View className="overflow-hidden rounded-lg border border-border bg-surface dark:border-border-dark dark:bg-surface-dark">
        <InfoRow icon="user" label="Username" value={user.username} />
        <View className="h-px bg-border dark:bg-border-dark" />
        <InfoRow icon="mail" label="Email" value={user.email} />
      </View>

      <Button
        title="Log out"
        variant="secondary"
        icon="log-out"
        loading={isLoggingOut}
        onPress={confirmLogout}
      />
    </ScrollView>
  );
}
