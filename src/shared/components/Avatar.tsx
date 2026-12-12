import { useState } from 'react';
import { Image, Text, View } from 'react-native';

type AvatarProps = {
  name: string;
  imageUrl?: string;
  size?: number;
};

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');

/**
 * Round profile picture. Falls back to the person's initials when there is
 * no image or it fails to load (e.g. offline).
 */
export function Avatar({ name, imageUrl, size = 40 }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const dimensions = { width: size, height: size, borderRadius: size / 2 };

  if (imageUrl && !failed) {
    return (
      <Image
        source={{ uri: imageUrl }}
        onError={() => setFailed(true)}
        accessibilityIgnoresInvertColors
        accessibilityLabel={`${name}'s profile picture`}
        className="bg-border dark:bg-border-dark"
        style={dimensions}
      />
    );
  }

  return (
    <View
      accessibilityLabel={`${name}'s profile picture`}
      className="items-center justify-center bg-primary dark:bg-primary-dark"
      style={dimensions}
    >
      <Text
        className="font-bold text-onPrimary"
        style={{ fontSize: size * 0.4 }}
      >
        {initialsOf(name)}
      </Text>
    </View>
  );
}
