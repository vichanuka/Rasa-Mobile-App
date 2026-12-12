/**
 * Rasa – recipe discovery app
 *
 * @format
 */

import './global.css';

import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { store } from './src/app/store';
import { setupReconnectRefetch } from './src/features/offline/reconnectListener';
import { RootNavigator } from './src/navigation/RootNavigator';

function App() {
  // Offline-first: refetch the data on screen when the device reconnects.
  useEffect(() => setupReconnectRefetch(store.dispatch), []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
