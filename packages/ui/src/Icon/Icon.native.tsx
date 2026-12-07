import { Image } from "expo-image";
import { iconAssets } from "./assets";
import { type IconProps, iconSize } from "./types";

export function Icon({ name, size = iconSize[name] }: IconProps) {
  return (
    <Image
      source={iconAssets[name]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
