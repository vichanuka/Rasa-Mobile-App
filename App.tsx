/**
 * Rasa – recipe discovery app
 *
 * @format
 */

import './global.css';

import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ComponentGallery } from './src/dev/ComponentGallery';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {/* Temporary (Step 1.4): replaced by the real navigator in Phase 2 */}
      <ComponentGallery />
    </SafeAreaProvider>
  );
}

export default App;
