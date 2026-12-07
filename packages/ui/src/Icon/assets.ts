import bell from "./assets/bell.svg";
import checkInverse from "./assets/check-inverse.svg";
import checkMuted from "./assets/check-muted.svg";
import clock from "./assets/clock.svg";
import refresh from "./assets/refresh.svg";
import type { IconName } from "./types";

export const iconAssets = {
  clock,
  bell,
  refresh,
  "check-muted": checkMuted,
  "check-inverse": checkInverse,
} satisfies Record<IconName, unknown>;
