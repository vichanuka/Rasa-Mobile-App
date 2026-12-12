import * as Keychain from 'react-native-keychain';

import type { AuthSession } from './authSlice';

/**
 * Secure storage for the login session (iOS Keychain / Android Keystore).
 * The brief forbids AsyncStorage/MMKV for tokens, because those are plain,
 * unencrypted files.
 *
 * The user's profile is saved next to the token so the app can still open
 * logged-in when there is no internet (offline-first twist).
 */

const SERVICE = 'com.rasa.auth.session';
const ACCOUNT = 'session'; // Keychain needs a "username"; the real data is the "password".

type StoredSession = AuthSession;

const keychainOptions: Keychain.SetOptions = {
  service: SERVICE,
  // Readable only while the device is unlocked, never copied to backups/other devices.
  accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  // Android: AES-GCM key kept in the hardware-backed Keystore, no biometric prompt.
  storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH,
};

export async function saveSession(session: StoredSession): Promise<void> {
  const result = await Keychain.setGenericPassword(
    ACCOUNT,
    JSON.stringify(session),
    keychainOptions,
  );
  if (!result) {
    throw new Error('Could not save the session securely');
  }
}

/** The saved session, or null if there is none (or it can't be read). */
export async function loadSession(): Promise<StoredSession | null> {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  if (!credentials) {
    return null;
  }
  try {
    const session = JSON.parse(credentials.password) as StoredSession;
    return session.token && session.user ? session : null;
  } catch {
    return null; // corrupted entry – treat as logged out
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
