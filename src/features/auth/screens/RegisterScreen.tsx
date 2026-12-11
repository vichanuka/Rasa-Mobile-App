import { View } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';

// Placeholder – the real registration form is built in Step 3.6.
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>) {
  return (
    <PlaceholderScreen name="Register" icon="user-plus">
      <View className="w-full">
        <Button
          title="Back to Login with a test username"
          variant="secondary"
          icon="log-in"
          onPress={() =>
            navigation.navigate('Login', { prefillUsername: 'emilys' })
          }
        />
      </View>
    </PlaceholderScreen>
  );
}
