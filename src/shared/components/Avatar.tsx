import { useState } from 'react';
import { Image, View } from 'react-native';

import { useThemeColors } from '../theme/useThemeColors';
import { Icon } from './Icon';

type AvatarProps = {
  name: string;
  imageUrl?: string;
  size?: number;
};

/**
 * Round profile picture.
 *
 * Fallback: a generic user silhouette on a soft grey circle. It sits behind
 * the photo, so it shows while the photo is loading, and stays when there is
 * no photo or it can't load (e.g. offline).
 */
export function Avatar({ name, imageUrl, size = 40 }: AvatarProps) {
  const palette = useThemeColors();
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(imageUrl) && !failed;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${name}'s profile picture`}
      className="items-center justify-center overflow-hidden bg-border dark:bg-border-dark"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      <Icon name="user" size={size * 0.55} color={palette.muted} />

      {showPhoto ? (
        <Image
          source={{ uri: imageUrl }}
          testID="avatar-photo"
          onError={() => setFailed(true)}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          className="absolute inset-0"
        />
      ) : null}
    </View>
  );
}
