import { ActivityIndicator, View } from 'react-native';

import { Logo } from '../shared/components';
import { useThemeColors } from '../shared/theme/useThemeColors';

/** Shown on app start while the saved session is checked. */
export function SplashScreen() {
  const palette = useThemeColors();
  return (
    <View
      accessibilityLabel="Loading Rasa"
      className="flex-1 items-center justify-center gap-xl bg-background dark:bg-background-dark"
    >
      <Logo size={200} />
      <ActivityIndicator color={palette.primary} />
    </View>
  );
}
