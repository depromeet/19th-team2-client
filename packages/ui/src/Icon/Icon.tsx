import { cn } from "../cn";
import { iconAssets } from "./assets";
import { type IconProps, iconSize } from "./types";

type WebIconProps = IconProps & {
  className?: string;
};

function toSrc(asset: unknown): string {
  if (typeof asset === "string") return asset;
  if (
    typeof asset === "object" &&
    asset !== null &&
    "src" in asset &&
    typeof asset.src === "string"
  ) {
    return asset.src;
  }
  throw new Error("지원하지 않는 svg 에셋 형식");
}

export function Icon({ name, size = iconSize[name], className }: WebIconProps) {
  return (
    // 장식용 아이콘이라 의미는 버튼·라벨 텍스트가 전달한다.
    // biome-ignore lint/performance/noImgElement: 공용 패키지는 next/image에 의존하지 않고, svg는 최적화 대상도 아니다.
    <img
      src={toSrc(iconAssets[name])}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={cn("shrink-0", className)}
    />
  );
}
