import { Text, View } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';

// Placeholder – the real login form is built in Step 3.2.
export function LoginScreen({
  navigation,
  route,
}: AuthStackScreenProps<'Login'>) {
  const prefillUsername = route.params?.prefillUsername;

  return (
    <PlaceholderScreen name="Login" icon="log-in">
      {prefillUsername ? (
        <Text className="text-body text-text dark:text-text-dark">
          Received param prefillUsername ={' '}
          <Text className="font-bold text-primary">{prefillUsername}</Text>
        </Text>
      ) : null}
      <View className="w-full">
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
