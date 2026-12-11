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

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
};

const initialState: AuthState = {
  token: null,
  user: null,
};

/**
 * Who is logged in. The root navigator reads this to decide between the
 * Auth flow and the Main tabs.
 * Only in memory for now – Step 3.4 stores the token in the Keychain.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedIn(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    loggedOut() {
      return initialState;
    },
  },
  selectors: {
    selectIsLoggedIn: state => state.token !== null,
    selectCurrentUser: state => state.user,
    selectToken: state => state.token,
  },
});

export const { loggedIn, loggedOut } = authSlice.actions;
export const { selectIsLoggedIn, selectCurrentUser, selectToken } =
  authSlice.selectors;
export default authSlice.reducer;
