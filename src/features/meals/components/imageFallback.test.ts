import { shouldShowPlaceholder } from './imageFallback';

describe('shouldShowPlaceholder', () => {
  it('shows the photo when it has not failed', () => {
    expect(shouldShowPlaceholder(null, false)).toBe(false);
    expect(shouldShowPlaceholder(null, true)).toBe(false);
  });

  it('shows the placeholder while still offline', () => {
    expect(shouldShowPlaceholder(true, true)).toBe(true);
  });

  it('retries the photo once the device is back online', () => {
    expect(shouldShowPlaceholder(true, false)).toBe(false);
  });

  it('keeps the placeholder for a photo that failed while online', () => {
    // e.g. a broken image URL – retrying would not help.
    expect(shouldShowPlaceholder(false, false)).toBe(true);
    expect(shouldShowPlaceholder(false, true)).toBe(true);
  });
});
