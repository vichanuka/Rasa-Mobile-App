import * as Keychain from 'react-native-keychain';

import { setupStore } from '../../app/store';
import type { AuthSession } from './authSlice';
import { logout, restoreSession, startSession } from './authThunks';
import { loadSession, saveSession } from './sessionStorage';

const savedSession: AuthSession = {
  token: 'saved-token',
  user: {
    id: 1,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
    email: 'emily.johnson@x.dummyjson.com',
  },
};

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let fetchMock: jest.SpyInstance;

beforeEach(() => {
  (Keychain as unknown as { __reset: () => void }).__reset();
  fetchMock = jest.spyOn(globalThis, 'fetch');
});

afterEach(async () => {
  fetchMock.mockRestore();
  // RTK batches RTK Query updates until the next animation frame (a 0 ms timer
  // in Jest). Let it fire before the test ends, or Jest warns after teardown.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
});

describe('restoreSession', () => {
  it('ends logged out when nothing is saved, without calling the API', async () => {
    const store = setupStore();
    expect(store.getState().auth.status).toBe('restoring');

    await store.dispatch(restoreSession());

    expect(store.getState().auth).toMatchObject({
      status: 'ready',
      token: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('logs in with the latest profile when the saved token is valid', async () => {
    await saveSession(savedSession);
    fetchMock.mockResolvedValue(
      jsonResponse(200, { ...savedSession.user, firstName: 'Em' }),
    );
    const store = setupStore();

    await store.dispatch(restoreSession());

    expect(store.getState().auth).toMatchObject({
      status: 'ready',
      token: 'saved-token',
      user: { firstName: 'Em' },
    });
  });

  it('deletes the session and logs out when the token is rejected', async () => {
    await saveSession(savedSession);
    fetchMock.mockResolvedValue(
      jsonResponse(401, { message: 'Invalid/Expired Token!' }),
    );
    const store = setupStore();

    await store.dispatch(restoreSession());

    expect(store.getState().auth.token).toBeNull();
    expect(await loadSession()).toBeNull();
  });

  it('keeps the saved session when offline (offline-first)', async () => {
    await saveSession(savedSession);
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const store = setupStore();

    await store.dispatch(restoreSession());

    expect(store.getState().auth).toMatchObject({
      status: 'ready',
      token: 'saved-token',
      user: { firstName: 'Emily' },
    });
    expect(await loadSession()).toEqual(savedSession);
  });
});

describe('startSession and logout', () => {
  it('saves the session on login and clears it on logout', async () => {
    const store = setupStore();

    await store.dispatch(startSession(savedSession));
    expect(store.getState().auth.token).toBe('saved-token');
    expect(await loadSession()).toEqual(savedSession);

    await store.dispatch(logout());
    expect(store.getState().auth).toMatchObject({
      status: 'ready',
      token: null,
      user: null,
    });
    expect(await loadSession()).toBeNull();
  });
});
