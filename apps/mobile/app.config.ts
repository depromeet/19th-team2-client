import type { ConfigContext, ExpoConfig } from "expo/config";

// 위젯·라이브 액티비티(expo-widgets)와 스크린타임 확장(react-native-device-activity)이
// 같은 App Group으로 데이터를 주고받아야 해서 한 곳에서 정한다.
const APP_GROUP = "group.cloud.pauz.mobile";

const appleTeamId = process.env.APPLE_TEAM_ID;
const kakaoNativeAppKey = process.env.KAKAO_NATIVE_APP_KEY;
// Firebase 설정 파일의 경로. 공개 레포라 파일을 커밋하지 않고 EAS 파일 환경 변수로 넣는다
const googleServicesPlist = process.env.GOOGLE_SERVICES_PLIST;
const googleServicesJson = process.env.GOOGLE_SERVICES_JSON;
const analyticsEnabled = Boolean(googleServicesPlist && googleServicesJson);

type PluginEntry = NonNullable<ExpoConfig["plugins"]>[number];

// 키가 없는 팀원도 Expo Go·시뮬레이터로 UI 작업을 할 수 있도록, 키가 필요한 플러그인은 키가 있을 때만 켠다.
const optionalPlugins: PluginEntry[] = [
  ...(appleTeamId
    ? [["react-native-device-activity", { appleTeamId, appGroup: APP_GROUP }] satisfies PluginEntry]
    : []),
  ...(kakaoNativeAppKey
    ? [["@react-native-kakao/core", { nativeAppKey: kakaoNativeAppKey }] satisfies PluginEntry]
    : []),
  ...(analyticsEnabled
    ? [
        "@react-native-firebase/app" satisfies PluginEntry,
        // 광고 식별자(IDFA)를 쓰지 않는다
        [
          "@react-native-firebase/analytics",
          { ios: { withoutAdIdSupport: true } },
        ] satisfies PluginEntry,
      ]
    : []),
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  // 카카오 SDK는 config plugin(네이티브 설정)과 별개로 JS에서도 앱 키로 초기화해야 한다 (src/features/auth/kakao.ts)
  extra: { ...config.extra, kakaoNativeAppKey, analyticsEnabled },
  name: config.name ?? "Pauz",
  slug: config.slug ?? "pauz",
  ios: {
    ...config.ios,
    appleTeamId,
    usesAppleSignIn: true,
    ...(analyticsEnabled ? { googleServicesFile: googleServicesPlist } : {}),
  },
  android: {
    ...config.android,
    ...(analyticsEnabled ? { googleServicesFile: googleServicesJson } : {}),
  },
  plugins: [
    ...(config.plugins ?? []),
    ["expo-widgets", { groupIdentifier: APP_GROUP }],
    // Face ID를 쓰지 않으므로 기본으로 들어가는 영어 권한 문구를 뺀다
    ["expo-secure-store", { faceIDPermission: false }],
    // 카카오 SDK는 기본 저장소에 없다. 카카오 플러그인이 넣어 주지 않아 직접 더한다. 빠지면 Android 빌드가 실패한다
    [
      "expo-build-properties",
      {
        // Firebase iOS SDK(Swift Package)는 동적 프레임워크로만 연결된다
        ios: { useFrameworks: "dynamic" },
        android: {
          // 휴대폰용만 만든다. x86은 에뮬레이터용이라 스토어에 필요 없고 빌드 시간만 늘린다
          buildArchs: ["armeabi-v7a", "arm64-v8a"],
          extraMavenRepos: ["https://devrepo.kakao.com/nexus/content/groups/public/"],
        },
      },
    ],
    ["expo-notifications", {}],
    ...optionalPlugins,
  ],
});
