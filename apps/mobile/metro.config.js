const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// @team2/ui 아이콘(Figma svg)을 에셋으로 번들해 expo-image로 그린다.
config.resolver.assetExts.push("svg");

// 브이하기의 손 인식(MediaPipe Hands) 파일. 코드로 읽지 않고 그대로 앱에 넣는다 (src/features/mission/missions/handFiles.ts)
for (const ext of ["wasm", "data", "tflite", "binarypb", "txt"]) {
  if (!config.resolver.assetExts.includes(ext)) config.resolver.assetExts.push(ext);
}

module.exports = config;
