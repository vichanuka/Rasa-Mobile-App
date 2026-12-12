import { createAppAsyncThunk } from '../../app/createAppAsyncThunk';
import { authApi } from './authApi';
import { isInvalidTokenError } from './authErrors';
import {
  loggedIn,
  loggedOut,
  sessionRestored,
  type AuthSession,
} from './authSlice';
import { clearSession, loadSession, saveSession } from './sessionStorage';

/**
 * Session lifecycle. Thunks keep Keychain access and API calls out of the
 * screens and out of the reducers (reducers must stay pure).
 */

/** After a successful login: save the session securely, then log in. */
export const startSession = createAppAsyncThunk(
  'auth/startSession',
  async (session: AuthSession, { dispatch }) => {
    try {
      await saveSession(session);
    } catch (error) {
      // Still log in; the user will just have to log in again next launch.
      console.warn('Could not save session to the Keychain', error);
    }
    dispatch(loggedIn(session));
  },
);

/**
 * On app start: is there a saved session, and is its token still valid?
 *  - nothing saved            → logged out
 *  - /auth/me succeeds        → logged in (with the latest profile)
 *  - token rejected (4xx)     → delete it, logged out
 *  - offline / server problem → trust the saved session, so the app still opens
 *                               offline (offline-first twist)
 */
export const restoreSession = createAppAsyncThunk(
  'auth/restoreSession',
  async (_: void, { dispatch }) => {
    const saved = await loadSession().catch(() => null);
    if (!saved) {
      dispatch(sessionRestored(null));
      return;
    }

    const result = await dispatch(
      authApi.endpoints.getCurrentUser.initiate(saved.token, {
        subscribe: false,
        forceRefetch: true,
      }),
    );

    if (result.data) {
      const fresh = { token: saved.token, user: result.data };
      dispatch(sessionRestored(fresh));
      await saveSession(fresh).catch(() => undefined);
      return;
    }

    if (isInvalidTokenError(result.error)) {
      await clearSession().catch(() => undefined);
      dispatch(sessionRestored(null));
      return;
    }

    dispatch(sessionRestored(saved));
  },
);

/** Log out: forget the session everywhere. */
export const logout = createAppAsyncThunk(
  'auth/logout',
  async (_: void, { dispatch }) => {
    await clearSession().catch(error =>
      console.warn('Could not clear the Keychain session', error),
    );
    dispatch(loggedOut());
    dispatch(authApi.util.resetApiState()); // drop cached /auth/me data
  },
);
