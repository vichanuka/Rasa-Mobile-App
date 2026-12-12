import { useState } from 'react';
import { Image, View } from 'react-native';

import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { useIsOffline } from '../../offline/networkStatus';
import { shouldShowPlaceholder, type ImageFailure } from './imageFallback';

type CategoryImageProps = {
  uri: string;
  /** Circle diameter in dp. */
  size: number;
  selected?: boolean;
};

/**
 * Round category picture. TheMealDB's category images are food cut-outs on a
 * transparent background, so they sit on a soft brand-tinted circle.
 * Selected → orange ring. Offline / broken image → a placeholder icon, retried
 * on reconnect (same rule as recipe photos).
 */
export function CategoryImage({
  uri,
  size,
  selected = false,
}: CategoryImageProps) {
  const palette = useThemeColors();
  const isOffline = useIsOffline();
  const [failedWhileOffline, setFailedWhileOffline] =
    useState<ImageFailure>(null);
  // A photo can fail just before NetInfo notices we're offline (see MealImage).
  if (isOffline && failedWhileOffline === false) {
    setFailedWhileOffline(true);
  }
  const showPlaceholder = shouldShowPlaceholder(failedWhileOffline, isOffline);

  return (
    <View
      className={`items-center justify-center overflow-hidden rounded-full border-2 bg-primary/10 dark:bg-surface-dark ${
        selected
          ? 'border-primary dark:border-primary-dark'
          : 'border-transparent'
      }`}
      style={{ width: size, height: size }}
    >
      {showPlaceholder ? (
        <Icon name="image" size={size * 0.35} color={palette.muted} />
      ) : (
        <Image
          source={{ uri }}
          onLoad={() => setFailedWhileOffline(null)}
          onError={() => setFailedWhileOffline(isOffline)}
          accessibilityIgnoresInvertColors
          resizeMode="contain"
          style={{ width: size * 0.8, height: size * 0.8 }}
        />
      )}
    </View>
  );
}
