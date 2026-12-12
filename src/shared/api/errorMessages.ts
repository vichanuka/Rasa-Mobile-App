import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export type ErrorDescription = { title: string; message: string };

/**
 * Title + message for a failed data request, for the shared ErrorState.
 * Tells "you're offline" apart from "the server failed", because the user
 * can fix the first one themselves.
 */
export function describeLoadError(
  error: FetchBaseQueryError | SerializedError | undefined,
  what: string, // e.g. "recipes" → "Couldn't load recipes"
): ErrorDescription {
  const status = error && 'status' in error ? error.status : undefined;

  if (status === 'FETCH_ERROR') {
    return {
      title: 'You’re offline',
      message: `Connect to the internet to load ${what}.`,
    };
  }
  if (status === 'TIMEOUT_ERROR') {
    return {
      title: 'This is taking too long',
      message: `The server didn’t respond in time while loading ${what}.`,
    };
  }
  if (typeof status === 'number' && status >= 500) {
    return {
      title: `Couldn’t load ${what}`,
      message: 'The recipe server is having problems. Please try again later.',
    };
  }
  return {
    title: `Couldn’t load ${what}`,
    message: 'Something went wrong. Please try again.',
  };
}
