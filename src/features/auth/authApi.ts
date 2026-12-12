import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { config } from '../../config/env';
import type { AuthUser } from './authSlice';
import type { LoginFormValues, RegisterFormValues } from './schemas';

// How long a DummyJSON token stays valid. Long enough that a restarted app
// can restore the session (Step 3.4) instead of asking to log in again.
const TOKEN_LIFETIME_MINUTES = 60 * 24 * 7; // 7 days

/** POST /auth/login response: the user's fields plus the tokens. */
type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken: string;
};

/** POST /users/add response (only what the app uses). */
export type RegisterResult = {
  id: number;
  username: string;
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
  baseQuery: fetchBaseQuery({ baseUrl: config.dummyJsonUrl, timeout: 15_000 }),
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

    /**
     * Simulated sign-up (allowed by the brief). DummyJSON replies 201 with a
     * new id but does NOT store the user, so the new account can't log in.
     */
    register: builder.mutation<
      RegisterResult,
      Omit<RegisterFormValues, 'confirmPassword'>
    >({
      query: newUser => ({
        url: '/users/add',
        method: 'POST',
        body: newUser,
      }),
      transformResponse: (response: RegisterResult): RegisterResult => ({
        id: response.id,
        username: response.username,
      }),
    }),

    // Checks a saved token and reloads the user on app start (Step 3.4).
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

export const {
  useLoginMutation,
  useRegisterMutation,
  useLazyGetCurrentUserQuery,
} = authApi;
