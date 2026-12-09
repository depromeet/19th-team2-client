import { Image } from "expo-image";

const logo = require("../../assets/images/logo.svg");

// Figma Design System > logo/type (워드마크 "Pause", 원본 51x15)
const RATIO = 15 / 51;

export function Logo({ width = 51 }: { width?: number }) {
  return (
    <Image
      source={logo}
      style={{ width, height: width * RATIO }}
      contentFit="contain"
      accessibilityLabel="Pause"
    />
  );
}
