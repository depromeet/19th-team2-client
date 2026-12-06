import type { ConfigContext, ExpoConfig } from "expo/config";

// 위젯·라이브 액티비티(expo-widgets)와 스크린타임 확장(react-native-device-activity)이
// 같은 App Group으로 데이터를 주고받아야 해서 한 곳에서 정한다.
const APP_GROUP = "group.com.depromeet.team2";

const appleTeamId = process.env.APPLE_TEAM_ID;
const kakaoNativeAppKey = process.env.KAKAO_NATIVE_APP_KEY;

type PluginEntry = NonNullable<ExpoConfig["plugins"]>[number];

// 키가 없는 팀원도 Expo Go·시뮬레이터로 UI 작업을 할 수 있도록, 키가 필요한 플러그인은 키가 있을 때만 켠다.
const optionalPlugins: PluginEntry[] = [
  ...(appleTeamId
    ? [["react-native-device-activity", { appleTeamId, appGroup: APP_GROUP }] satisfies PluginEntry]
    : []),
  ...(kakaoNativeAppKey
    ? [["@react-native-kakao/core", { nativeAppKey: kakaoNativeAppKey }] satisfies PluginEntry]
    : []),
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? "19th-team2",
  slug: config.slug ?? "19th-team2",
  ios: {
    ...config.ios,
    appleTeamId,
    usesAppleSignIn: true,
  },
  plugins: [
    ...(config.plugins ?? []),
    ["expo-widgets", { groupIdentifier: APP_GROUP }],
    "expo-secure-store",
    ["expo-notifications", {}],
    ["expo-sensors", { motionPermission: "미션 중 걸음 수를 세기 위해 동작 정보에 접근해요." }],
    ...optionalPlugins,
  ],
});
