import { Image } from 'react-native';

// The round "plate" logo (chilli, lime, "RASA / රස") on a transparent
// background, recoloured to the design tokens: ring = primary, plate =
// background, lettering = text. The plate has its own light centre, so it
// works on both light and dark screens without a separate dark-mode version.
const logo = require('../../assets/images/logo.png');

type LogoProps = {
  /** Diameter in dp (the logo is round). */
  size?: number;
};

/** The Rasa logo. */
export function Logo({ size = 160 }: LogoProps) {
  return (
    <Image
      source={logo}
      accessibilityRole="image"
      accessibilityLabel="Rasa"
      accessibilityIgnoresInvertColors
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}
