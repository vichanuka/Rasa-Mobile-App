import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { AuthUser } from './authSlice';
import type { LoginFormValues } from './schemas';

const DUMMYJSON_URL = 'https://dummyjson.com';

// How long a DummyJSON token stays valid. Long enough that a restarted app
// can restore the session (Step 3.4) instead of asking to log in again.
const TOKEN_LIFETIME_MINUTES = 60 * 24 * 7; // 7 days

/** POST /auth/login response: the user's fields plus the tokens. */
type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken: string;
};

/** What the app keeps after logging in. */
export type LoginResult = {
  token: string;
  user: AuthUser;
};

/** Keep only the fields the app uses (DummyJSON returns many more). */
export const toAuthUser = (data: AuthUser): AuthUser => ({
  id: data.id,
  username: data.username,
  firstName: data.firstName,
  lastName: data.lastName,
  email: data.email,
  image: data.image,
});

/**
 * DummyJSON authentication, via RTK Query.
 * RTK Query gives each call loading / error state and keeps the request code
 * out of the screens.
 */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: DUMMYJSON_URL, timeout: 15_000 }),
  endpoints: builder => ({
    login: builder.mutation<LoginResult, LoginFormValues>({
      query: ({ username, password }) => ({
        url: '/auth/login',
        method: 'POST',
        body: { username, password, expiresInMins: TOKEN_LIFETIME_MINUTES },
      }),
      transformResponse: (response: LoginResponse): LoginResult => ({
        token: response.accessToken,
        user: toAuthUser(response),
      }),
    }),

    // Used in Step 3.4 to check a saved token and reload the user on app start.
    getCurrentUser: builder.query<AuthUser, string>({
      query: token => ({
        url: '/auth/me',
        headers: { Authorization: `Bearer ${token}` },
      }),
      transformResponse: toAuthUser,
      // A one-off check at start-up; nothing to gain from caching it.
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useLoginMutation, useLazyGetCurrentUserQuery } = authApi;
