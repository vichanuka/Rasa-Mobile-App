import { Text, View } from 'react-native';

import { useAppDispatch } from '../../../app/hooks';
import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';
import { loggedIn } from '../authSlice';

// Placeholder – the real login form is built in Step 3.2.
export function LoginScreen({
  navigation,
  route,
}: AuthStackScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const prefillUsername = route.params?.prefillUsername;

  // TEMPORARY: pretends to log in until the real DummyJSON login (Step 3.3).
  const fakeLogin = () =>
    dispatch(
      loggedIn({
        token: 'fake-token',
        user: {
          id: 1,
          username: 'emilys',
          firstName: 'Emily',
          lastName: 'Johnson',
          email: 'emily.johnson@x.dummyjson.com',
        },
      }),
    );

  return (
    <PlaceholderScreen name="Login" icon="log-in">
      {prefillUsername ? (
        <Text className="text-body text-text dark:text-text-dark">
          Received param prefillUsername ={' '}
          <Text className="font-bold text-primary">{prefillUsername}</Text>
        </Text>
      ) : null}
      <View className="w-full gap-md">
        <Button title="Fake login" icon="log-in" onPress={fakeLogin} />
        <Button
          title="Go to Register"
          variant="secondary"
          icon="user-plus"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </PlaceholderScreen>
  );
}
