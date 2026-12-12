import { Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import { Button } from '../../../shared/components';
import { selectCurrentUser } from '../../auth/authSlice';
import { logout } from '../../auth/authThunks';

// Placeholder – the full profile (avatar, email) and theme toggle come in Steps 3.5 and 7.1.
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  return (
    <PlaceholderScreen name="Profile" icon="user">
      {user ? (
        <Text className="text-body text-text dark:text-text-dark">
          Logged in as{' '}
          <Text className="font-bold text-primary">
            {user.firstName} {user.lastName}
          </Text>
        </Text>
      ) : null}
      <View className="w-full">
        <Button
          title="Log out"
          variant="secondary"
          icon="log-out"
          onPress={() => dispatch(logout())}
        />
      </View>
    </PlaceholderScreen>
  );
}
