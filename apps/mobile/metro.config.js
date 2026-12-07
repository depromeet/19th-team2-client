const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// @team2/ui 아이콘(Figma svg)을 에셋으로 번들해 expo-image로 그린다.
config.resolver.assetExts.push("svg");

module.exports = config;
