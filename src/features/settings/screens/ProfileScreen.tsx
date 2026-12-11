import { View } from 'react-native';

import { PlaceholderScreen } from '../../../dev/PlaceholderScreen';
import type { MainTabScreenProps } from '../../../navigation/types';
import { Button } from '../../../shared/components';

// Placeholder – user details, logout and the theme toggle come in Steps 3.5 and 7.1.
export function ProfileScreen({ navigation }: MainTabScreenProps<'ProfileTab'>) {
  return (
    <PlaceholderScreen name="Profile" icon="user">
      <View className="w-full">
        {/* Temporary until Step 2.4 switches flows based on login state */}
        <Button
          title="Open Login screen (temporary)"
          variant="secondary"
          icon="log-in"
          onPress={() => navigation.navigate('Auth', { screen: 'Login' })}
        />
      </View>
    </PlaceholderScreen>
  );
}
