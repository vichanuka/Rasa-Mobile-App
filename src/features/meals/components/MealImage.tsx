import { useState } from 'react';
import { Image, Text, View } from 'react-native';

import { Icon } from '../../../shared/components';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { useIsOffline } from '../../offline/networkStatus';
import { thumbnailUrl } from '../mealMappers';
import { shouldShowPlaceholder, type ImageFailure } from './imageFallback';

type MealImageProps = {
  /** Full-size thumbnail URL from TheMealDB. */
  uri: string;
  /** 'medium' for cards, 'large' for the Details header. */
  size: 'medium' | 'large';
  /** Sizing for the box, e.g. "aspect-[4/3] w-full". */
  className?: string;
  accessibilityLabel?: string;
};

/**
 * OFFLINE-FIRST TWIST – recipe photos.
 *
 * Text data is saved for offline use, but photos are only in the image cache
 * if they were already shown. So:
 *  - while a photo loads, a placeholder icon is visible (not an empty box)
 *  - if it can't load, the placeholder stays, with a short note on big images
 *  - if it failed because we were offline, it's retried once we're back online
 */
export function MealImage({
  uri,
  size,
  className = '',
  accessibilityLabel,
}: MealImageProps) {
  const palette = useThemeColors();
  const isOffline = useIsOffline();
  const [failedWhileOffline, setFailedWhileOffline] =
    useState<ImageFailure>(null);
  // A photo can fail a moment BEFORE NetInfo notices we're offline. Once it
  // does, count that failure as an offline one, so it's retried on reconnect.
  // (Updating state during render is React's pattern for this; no effect.)
  if (isOffline && failedWhileOffline === false) {
    setFailedWhileOffline(true);
  }
  const showPlaceholder = shouldShowPlaceholder(failedWhileOffline, isOffline);
  const isLarge = size === 'large';

  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      className={`items-center justify-center overflow-hidden bg-border dark:bg-border-dark ${className}`}
    >
      {/* Placeholder: sits behind the photo, so it also shows while loading */}
      <View className="items-center gap-xs p-md">
        <Icon
          name={showPlaceholder ? 'camera-off' : 'image'}
          size={isLarge ? 40 : 28}
          color={palette.muted}
        />
        {showPlaceholder && isLarge ? (
          <Text className="text-caption text-muted dark:text-muted-dark">
            {isOffline ? 'Photo unavailable offline' : 'Photo unavailable'}
          </Text>
        ) : null}
      </View>

      {showPlaceholder ? null : (
        <Image
          source={{ uri: thumbnailUrl(uri, size) }}
          onLoad={() => setFailedWhileOffline(null)}
          onError={() => setFailedWhileOffline(isOffline)}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          className="absolute inset-0"
        />
      )}
    </View>
  );
}
