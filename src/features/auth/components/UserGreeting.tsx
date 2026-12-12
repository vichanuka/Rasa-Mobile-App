import { useNavigation } from '@react-navigation/native';
import { Pressable, Text } from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import { Avatar } from '../../../shared/components';
import { selectCurrentUser } from '../authSlice';

/** Header title on Home: greets the logged-in user by first name. */
export function UserGreetingTitle() {
  const user = useAppSelector(selectCurrentUser);

  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      className="text-title font-bold text-text dark:text-text-dark"
    >
      {user ? `Hi, ${user.firstName}` : 'Rasa'}
    </Text>
  );
}

/** Header button on Home: the user's avatar, opens the Profile tab. */
export function UserAvatarButton() {
  const user = useAppSelector(selectCurrentUser);
  const navigation = useNavigation();

  if (!user) {
    return null;
  }

  return (
    <Pressable
      onPress={() => navigation.navigate('Main', { screen: 'ProfileTab' })}
      accessibilityRole="button"
      accessibilityLabel="Open your profile"
      className="min-h-touch min-w-touch items-center justify-center"
    >
      <Avatar
        name={`${user.firstName} ${user.lastName}`}
        imageUrl={user.image}
        size={36}
      />
    </Pressable>
  );
}
