/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import './global.css';

import { NewAppScreen } from '@react-native/new-app-screen';
import {
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { Icon } from './src/shared/components/Icon';
import { colors, spacing } from './src/shared/theme/tokens';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Temporary design-token check (Step 1.2) – remove in a later step */}
      <View
        className="items-center gap-sm bg-primary px-lg pb-md"
        style={{ paddingTop: safeAreaInsets.top + spacing.md }}
      >
        <Text className="text-heading font-bold text-onPrimary">
          Rasa tokens work
        </Text>
        <View className="flex-row gap-sm">
          <View className="min-h-touch min-w-touch rounded-md bg-surface" />
          <View className="min-h-touch min-w-touch rounded-md bg-text" />
          <View className="min-h-touch min-w-touch rounded-md bg-muted" />
          <View className="min-h-touch min-w-touch rounded-md bg-success" />
          <View className="min-h-touch min-w-touch rounded-md bg-danger" />
          <View className="min-h-touch min-w-touch rounded-md bg-warning" />
        </View>
        {/* Temporary Feather icon check (Step 1.3) */}
        <View className="flex-row gap-sm">
          <View className="min-h-touch min-w-touch items-center justify-center rounded-md bg-surface">
            <Icon name="heart" color={colors.primary.DEFAULT} />
          </View>
          <View className="min-h-touch min-w-touch items-center justify-center rounded-md bg-surface">
            <Icon name="home" />
          </View>
          <View className="min-h-touch min-w-touch items-center justify-center rounded-md bg-surface">
            <Icon name="user" color={colors.muted.DEFAULT} />
          </View>
          <View className="min-h-touch min-w-touch items-center justify-center rounded-md bg-surface">
            <Icon name="wifi-off" color={colors.danger.DEFAULT} />
          </View>
        </View>
      </View>
      <NewAppScreen
        templateFileName="App.tsx"
        safeAreaInsets={{ ...safeAreaInsets, top: 0 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
