import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** The logged-in user, as returned by DummyJSON (only the fields the app uses). */
export type AuthUser = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
  /**
   * 'restoring' – on app start, while the saved session is checked (splash screen).
   * 'ready'     – we know whether the user is logged in or not.
   */
  status: 'restoring' | 'ready';
};

const initialState: AuthState = {
  token: null,
  user: null,
  status: 'restoring',
};

/**
 * Who is logged in. The root navigator reads this to decide between the
 * splash screen, the Auth flow and the Main tabs.
 * Saving to / reading from the Keychain happens in authThunks.ts.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedIn(state, action: PayloadAction<AuthSession>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.status = 'ready';
    },
    loggedOut() {
      return { ...initialState, status: 'ready' as const };
    },
    /** End of the start-up check: a valid session, or null for "logged out". */
    sessionRestored(state, action: PayloadAction<AuthSession | null>) {
      state.token = action.payload?.token ?? null;
      state.user = action.payload?.user ?? null;
      state.status = 'ready';
    },
  },
  selectors: {
    selectIsLoggedIn: state => state.token !== null,
    selectIsRestoringSession: state => state.status === 'restoring',
    selectCurrentUser: state => state.user,
    selectToken: state => state.token,
  },
});

export const { loggedIn, loggedOut, sessionRestored } = authSlice.actions;
export const {
  selectIsLoggedIn,
  selectIsRestoringSession,
  selectCurrentUser,
  selectToken,
} = authSlice.selectors;
export default authSlice.reducer;
