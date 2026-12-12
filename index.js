/**
 * @format
 */

import { AppRegistry, LogBox } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// NativeWind's runtime (react-native-css-interop) registers `className` support
// for every core component at start-up, including the deprecated
// ImageBackground – just touching it logs this warning. Rasa never uses
// ImageBackground, so the warning is noise; in debug builds its LogBox badge
// would sit on top of the tab bar. Only this exact message is hidden.
LogBox.ignoreLogs(['ImageBackground is deprecated']);

AppRegistry.registerComponent(appName, () => App);
