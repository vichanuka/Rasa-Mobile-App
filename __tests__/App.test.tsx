/**
 * Smoke test: the whole app starts – store, theme, navigation and session
 * restore – and, with no saved session, lands on the login screen.
 */
import { render, screen } from '@testing-library/react-native';

import App from '../App';

test('starts and shows the login screen when logged out', async () => {
  await render(<App />);

  expect(
    await screen.findByRole('button', { name: 'Log in' }),
  ).toBeOnTheScreen();
});
