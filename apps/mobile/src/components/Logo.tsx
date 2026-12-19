import { Image } from "expo-image";

const logo = require("../../assets/images/logo.svg");

/** 스플래시·로그인의 워드마크 "Pauz" (Figma 최종 MVP 0.1) */
export function Logo() {
  return (
    <Image
      source={logo}
      style={{ width: 140, height: 50 }}
      contentFit="contain"
      accessibilityLabel="Pauz"
    />
  );
}
