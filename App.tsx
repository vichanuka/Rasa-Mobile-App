/**
 * Rasa – recipe discovery app
 *
 * @format
 */

import './global.css';

import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { store } from './src/app/store';
import { ComponentGallery } from './src/dev/ComponentGallery';

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        {/* Temporary (Step 1.4): replaced by the real navigator in Phase 2 */}
        <ComponentGallery />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
