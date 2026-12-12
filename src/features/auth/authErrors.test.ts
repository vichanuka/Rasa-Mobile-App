import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import {
  AUTH_ERROR_MESSAGES,
  getLoginErrorMessage,
  getRegisterErrorMessage,
} from './authErrors';

describe('getLoginErrorMessage', () => {
  it.each<[string, FetchBaseQueryError, string]>([
    [
      'wrong username or password (400)',
      { status: 400, data: { message: 'Invalid credentials' } },
      AUTH_ERROR_MESSAGES.invalidCredentials,
    ],
    [
      'unauthorised (401)',
      { status: 401, data: {} },
      AUTH_ERROR_MESSAGES.invalidCredentials,
    ],
    [
      'no internet',
      { status: 'FETCH_ERROR', error: 'TypeError: Network request failed' },
      AUTH_ERROR_MESSAGES.offline,
    ],
    [
      'timeout',
      { status: 'TIMEOUT_ERROR', error: 'AbortError' },
      AUTH_ERROR_MESSAGES.timeout,
    ],
    [
      'server error (503)',
      { status: 503, data: {} },
      AUTH_ERROR_MESSAGES.server,
    ],
    [
      'other HTTP error (404)',
      { status: 404, data: {} },
      AUTH_ERROR_MESSAGES.unknown,
    ],
  ])('maps %s to a friendly message', (_case, error, expected) => {
    expect(getLoginErrorMessage(error)).toBe(expected);
  });

  it('falls back to a generic message for non-HTTP errors', () => {
    expect(getLoginErrorMessage({ message: 'boom' })).toBe(
      AUTH_ERROR_MESSAGES.unknown,
    );
    expect(getLoginErrorMessage(undefined)).toBe(AUTH_ERROR_MESSAGES.unknown);
  });
});

describe('getRegisterErrorMessage', () => {
  it('uses a registration-specific message when the server rejects the form', () => {
    expect(getRegisterErrorMessage({ status: 400, data: {} })).toBe(
      AUTH_ERROR_MESSAGES.registrationRejected,
    );
  });

  it('shares the network messages with login', () => {
    expect(
      getRegisterErrorMessage({ status: 'FETCH_ERROR', error: 'offline' }),
    ).toBe(AUTH_ERROR_MESSAGES.offline);
  });
});
