/**
 * Remembers HOW an image failed: `null` = it hasn't failed,
 * `true` = it failed while the device was offline, `false` = while online.
 */
export type ImageFailure = boolean | null;

/**
 * Should the placeholder be shown instead of the photo?
 *  - never failed                    → no, show the photo
 *  - failed while offline, now online → no, try the photo again
 *  - otherwise (still offline, or a broken URL while online) → yes
 */
export function shouldShowPlaceholder(
  failedWhileOffline: ImageFailure,
  isOffline: boolean,
): boolean {
  if (failedWhileOffline === null) {
    return false;
  }
  const backOnline = failedWhileOffline && !isOffline;
  return !backOnline;
}
