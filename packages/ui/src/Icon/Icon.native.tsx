import { tokens } from "@team2/shared";
import { Image } from "expo-image";
import { iconAssets } from "./assets";
import { type IconProps, iconSize } from "./types";

export function Icon({ name, size = iconSize[name], color }: IconProps) {
  return (
    <Image
      source={iconAssets[name]}
      style={{ width: size, height: size }}
      contentFit="contain"
      tintColor={color ? tokens.color[color] : undefined}
      accessible={false}
    />
  );
}
