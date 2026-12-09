import apps from "./assets/apps.svg";
import appsSolid from "./assets/apps-solid.svg";
import arrowLeft from "./assets/arrow-left.svg";
import bell from "./assets/bell.svg";
import check from "./assets/check.svg";
import checkInverse from "./assets/check-inverse.svg";
import checkMuted from "./assets/check-muted.svg";
import chevronDown from "./assets/chevron-down.svg";
import chevronRight from "./assets/chevron-right.svg";
import clock from "./assets/clock.svg";
import flag from "./assets/flag.svg";
import flagSolid from "./assets/flag-solid.svg";
import help from "./assets/help.svg";
import home from "./assets/home.svg";
import homeSolid from "./assets/home-solid.svg";
import minus from "./assets/minus.svg";
import my from "./assets/my.svg";
import mySolid from "./assets/my-solid.svg";
import plus from "./assets/plus.svg";
import power from "./assets/power.svg";
import refresh from "./assets/refresh.svg";
import trash from "./assets/trash.svg";
import x from "./assets/x.svg";
import type { IconName } from "./types";

export const iconAssets = {
  clock,
  bell,
  refresh,
  "check-muted": checkMuted,
  "check-inverse": checkInverse,
  home,
  "home-solid": homeSolid,
  apps,
  "apps-solid": appsSolid,
  flag,
  "flag-solid": flagSolid,
  my,
  "my-solid": mySolid,
  "arrow-left": arrowLeft,
  "chevron-down": chevronDown,
  "chevron-right": chevronRight,
  minus,
  plus,
  power,
  x,
  check,
  trash,
  help,
} satisfies Record<IconName, unknown>;
