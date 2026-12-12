/**
 * Rasa – recipe discovery app
 *
 * @format
 */

import './global.css';

import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { store } from './src/app/store';
import { setupReconnectRefetch } from './src/features/offline/reconnectListener';
import { ThemeController } from './src/features/settings/ThemeController';
import { RootNavigator } from './src/navigation/RootNavigator';

function App() {
  // Offline-first: refetch the data on screen when the device reconnects.
  useEffect(() => setupReconnectRefetch(store.dispatch), []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeController />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
