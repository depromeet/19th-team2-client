import alarmSolid from "./assets/alarm-solid.svg";
import alert from "./assets/alert.svg";
import alertSolid from "./assets/alert-solid.svg";
import apps from "./assets/apps.svg";
import appsSolid from "./assets/apps-solid.svg";
import arrowDown from "./assets/arrow-down.svg";
import arrowLeft from "./assets/arrow-left.svg";
import arrows from "./assets/arrows.svg";
import avatar from "./assets/avatar.svg";
import back from "./assets/back.svg";
import bell from "./assets/bell.svg";
import bellFill from "./assets/bell-fill.svg";
import bellSolid from "./assets/bell-solid.svg";
import cameraSolid from "./assets/camera-solid.svg";
import check from "./assets/check.svg";
import checkCircle from "./assets/check-circle.svg";
import checkFill from "./assets/check-fill.svg";
import checkInverse from "./assets/check-inverse.svg";
import checkMuted from "./assets/check-muted.svg";
import chevronDown from "./assets/chevron-down.svg";
import chevronRight from "./assets/chevron-right.svg";
import clock from "./assets/clock.svg";
import clockLg from "./assets/clock-lg.svg";
import del from "./assets/delete.svg";
import download from "./assets/download.svg";
import expand from "./assets/expand.svg";
import flag from "./assets/flag.svg";
import flagSolid from "./assets/flag-solid.svg";
import help from "./assets/help.svg";
import home from "./assets/home.svg";
import homeSolid from "./assets/home-solid.svg";
import imageSolid from "./assets/image-solid.svg";
import minus from "./assets/minus.svg";
import my from "./assets/my.svg";
import mySolid from "./assets/my-solid.svg";
import play from "./assets/play.svg";
import plus from "./assets/plus.svg";
import power from "./assets/power.svg";
import reduction from "./assets/reduction.svg";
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
  alert: alert,
  "check-circle": checkCircle,
  delete: del,
  "alert-solid": alertSolid,
  play: play,
  arrows: arrows,
  "arrow-down": arrowDown,
  "clock-lg": clockLg,
  "bell-solid": bellSolid,
  "camera-solid": cameraSolid,
  "bell-fill": bellFill,
  "alarm-solid": alarmSolid,
  "check-fill": checkFill,
  avatar,
  back,
  download,
  expand,
  reduction,
  "image-solid": imageSolid,
} satisfies Record<IconName, unknown>;
