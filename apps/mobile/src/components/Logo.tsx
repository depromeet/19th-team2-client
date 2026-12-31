import { Image } from "expo-image";

const logo = require("../../assets/images/logo.webp");

/** 스플래시·로그인의 워드마크 "Pauz". 화면이 뜰 때 한 번만 움직인다 (ver 1.0.4) */
export function Logo() {
  return (
    <Image
      source={logo}
      style={{ width: 126, height: 60 }}
      contentFit="contain"
      accessibilityLabel="Pauz"
    />
  );
}
