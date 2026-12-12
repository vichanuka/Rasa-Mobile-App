import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

type ApiError = FetchBaseQueryError | SerializedError | undefined;

export const AUTH_ERROR_MESSAGES = {
  invalidCredentials: 'Incorrect username or password.',
  registrationRejected:
    'We couldn’t create your account. Please check your details and try again.',
  offline: 'No internet connection. Check your network and try again.',
  timeout: 'The server took too long to respond. Please try again.',
  server: 'The server is having problems. Please try again later.',
  unknown: 'Something went wrong. Please try again.',
} as const;

/**
 * True when the server rejected the token itself (expired / invalid), as opposed
 * to the request failing because of the network or a server problem.
 */
export function isInvalidTokenError(error: ApiError): boolean {
  return (
    !!error &&
    'status' in error &&
    (error.status === 400 || error.status === 401 || error.status === 403)
  );
}

/**
 * Turns an RTK Query error into a message a user can understand.
 * `rejectedMessage` is what to say when the server refuses the request (400/401),
 * which depends on the form. Pure function (no React), so it is unit-tested.
 */
function toFriendlyMessage(error: ApiError, rejectedMessage: string): string {
  if (!error || !('status' in error)) {
    return AUTH_ERROR_MESSAGES.unknown;
  }

  switch (error.status) {
    case 'FETCH_ERROR': // no connection / DNS failure
      return AUTH_ERROR_MESSAGES.offline;
    case 'TIMEOUT_ERROR':
      return AUTH_ERROR_MESSAGES.timeout;
    case 400:
    case 401:
      return rejectedMessage;
    default:
      return typeof error.status === 'number' && error.status >= 500
        ? AUTH_ERROR_MESSAGES.server
        : AUTH_ERROR_MESSAGES.unknown;
  }
}

/** Login form. DummyJSON answers a wrong password with 400 "Invalid credentials". */
export const getLoginErrorMessage = (error: ApiError) =>
  toFriendlyMessage(error, AUTH_ERROR_MESSAGES.invalidCredentials);

/** Register form. */
export const getRegisterErrorMessage = (error: ApiError) =>
  toFriendlyMessage(error, AUTH_ERROR_MESSAGES.registrationRejected);
