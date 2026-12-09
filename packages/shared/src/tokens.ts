/**
 * 웹·앱 공통 디자인 토큰. 원본은 Figma "Design System" 페이지 (치2카와).
 * 웹은 apps/web/src/app/globals.css의 @theme에 같은 값을 둔다 (값이 어긋나면 web 테스트가 실패한다).
 *
 * 이름은 Figma 토큰 이름을 그대로 따른다. (color-semantic-fg-neutral-primary → color["fg-neutral-primary"])
 * 화면에서는 semantic(color)을 쓰고, palette(atomic)는 semantic에 없는 값이 꼭 필요할 때만 쓴다.
 */

/** color-atomic-* (Figma 변수 컬렉션 Color/Atomic) */
const palette = {
  "common-white": "#FFFFFF",
  "common-black": "#000000",

  "gray-50": "#F8F8F8",
  "gray-70": "#F3F3F3",
  "gray-100": "#E8E9EA",
  "gray-200": "#DDDEE0",
  "gray-300": "#CDCFD1",
  "gray-400": "#BEC1C3",
  "gray-500": "#A1A2A3",
  "gray-600": "#808385",
  "gray-700": "#636567",
  "gray-800": "#4C4D4F",
  "gray-900": "#212324",

  "primary-50": "#F6FBFF",
  "primary-100": "#E9F4FF",
  "primary-200": "#D5EAFF",
  "primary-300": "#BADDFF",
  "primary-400": "#9ACDFE",
  "primary-500": "#75BBFD",
  "primary-600": "#4FA6F3",
  "primary-700": "#2E8BD7",
  "primary-800": "#1D69A5",
  "primary-900": "#073F6E",

  "secondary-50": "#FFFBF2",
  "secondary-100": "#FFF4DE",
  "secondary-200": "#FFE8BC",
  "secondary-300": "#FFD98D",
  "secondary-400": "#FFC75B",
  "secondary-500": "#FFB835",
  "secondary-600": "#FAA70E",
  "secondary-700": "#CC8008",
  "secondary-800": "#9A5B06",
  "secondary-900": "#6B3B06",

  "green-50": "#EDFAF6",
  "green-100": "#D9F6E9",
  "green-200": "#C4F2DC",
  "green-300": "#8FEDC4",
  "green-400": "#5FE2B0",
  "green-500": "#4BD9A3",
  "green-600": "#26D08F",
  "green-700": "#00A566",
  "green-800": "#00653F",
  "green-900": "#0A2B24",

  "red-50": "#FFF4F3",
  "red-100": "#FFE5E3",
  "red-200": "#FFC8C4",
  "red-300": "#FFA39D",
  "red-400": "#FF766E",
  "red-500": "#FF6259",
  "red-600": "#FF4D44",
  "red-700": "#CB332D",
  "red-800": "#9A2420",
  "red-900": "#6C1917",

  // common/black + 불투명도 (2.7% ~ 89%)
  "black-alpha-50": "#00000007",
  "black-alpha-100": "#0000000C",
  "black-alpha-200": "#00000010",
  "black-alpha-300": "#00000021",
  "black-alpha-400": "#0000002C",
  "black-alpha-500": "#0000004C",
  "black-alpha-600": "#00000074",
  "black-alpha-700": "#000000A2",
  "black-alpha-800": "#000000D0",
  "black-alpha-900": "#000000E3",

  // common/white + 불투명도 (5% ~ 96%)
  "white-alpha-50": "#FFFFFF0D",
  "white-alpha-100": "#FFFFFF17",
  "white-alpha-200": "#FFFFFF21",
  "white-alpha-300": "#FFFFFF2E",
  "white-alpha-400": "#FFFFFF3D",
  "white-alpha-500": "#FFFFFF61",
  "white-alpha-600": "#FFFFFF8C",
  "white-alpha-700": "#FFFFFFB2",
  "white-alpha-800": "#FFFFFFDE",
  "white-alpha-900": "#FFFFFFEB",
  "white-alpha-1000": "#FFFFFFF5",

  // primary-700 + 불투명도 (5% ~ 90%)
  "primary-alpha-50": "#2E8BD70D",
  "primary-alpha-100": "#2E8BD71A",
  "primary-alpha-200": "#2E8BD733",
  "primary-alpha-300": "#2E8BD74C",
  "primary-alpha-400": "#2E8BD766",
  "primary-alpha-500": "#2E8BD780",
  "primary-alpha-600": "#2E8BD799",
  "primary-alpha-700": "#2E8BD7B2",
  "primary-alpha-800": "#2E8BD7CC",
  "primary-alpha-900": "#2E8BD7E6",
} as const;

/**
 * color-semantic-*
 * Figma 변수에는 atomic만 남아 있어(Semantic-Color는 아직 Ready for dev 전) 이름은 이전 표를 유지하고 새 atomic 값에 연결한다.
 * Figma의 *-pressed는 "기본색 + black-alpha 덧칠" 두 겹이라, 앱·웹 어디서나 한 값으로 쓰도록 합성한 색을 둔다.
 */
const color = {
  "fg-neutral-primary": palette["gray-900"],
  "fg-neutral-secondary": palette["gray-800"],
  "fg-neutral-tertiary": palette["gray-600"],
  "fg-neutral-disabled": palette["gray-400"],
  "fg-inverse-primary": palette["white-alpha-1000"],
  "fg-inverse-secondary": palette["white-alpha-800"],
  "fg-inverse-tertiary": palette["white-alpha-600"],
  "fg-inverse-disabled": palette["white-alpha-400"],
  "fg-brand-primary": palette["primary-700"],
  "fg-brand-contrast": palette["primary-900"],
  "fg-informative-primary": palette["primary-700"],
  "fg-informative-contrast": palette["primary-900"],
  "fg-positive-primary": palette["green-700"],
  "fg-positive-contrast": palette["green-900"],
  "fg-secondary-primary": palette["secondary-700"],
  "fg-warning-primary": palette["red-700"],
  "fg-warning-contrast": palette["red-900"],

  "bg-neutral-primary": palette["common-white"],
  "bg-neutral-secondary": palette["gray-50"],
  "bg-neutral-elevated-primary": palette["common-white"],
  "bg-neutral-elevated-secondary": palette["gray-50"],
  "bg-surface-primary": palette["common-white"],
  /** gray-50 + black-alpha-200 */
  "bg-surface-default-pressed": "#E8E8E8",
  "bg-surface-secondary": palette["gray-50"],
  /** gray-50 + black-alpha-200 */
  "bg-surface-secondary-pressed": "#E8E8E8",
  "bg-dimmer": palette["black-alpha-600"],
  "bg-brand-weak": palette["primary-100"],
  /** primary-100 + black-alpha-300 */
  "bg-brand-weak-pressed": "#CBD5DE",
  "bg-brand-solid": palette["primary-600"],
  /** primary-900 + black-alpha-300 */
  "bg-brand-solid-pressed": "#063760",
  "bg-informative-weak": palette["primary-50"],
  /** primary-100 + black-alpha-300 */
  "bg-informative-weak-pressed": "#CBD5DE",
  "bg-informative-solid": palette["primary-600"],
  /** primary-900 + black-alpha-300 */
  "bg-informative-solid-pressed": "#063760",
  "bg-positive-weak": palette["green-50"],
  /** green-100 + black-alpha-300 */
  "bg-positive-weak-pressed": "#BDD6CB",
  "bg-positive-solid": palette["green-600"],
  /** green-900 + black-alpha-300 */
  "bg-positive-solid-pressed": "#09251F",
  "bg-secondary-weak": palette["secondary-100"],
  "bg-warning-weak": palette["red-50"],
  /** red-100 + black-alpha-300 */
  "bg-warning-weak-pressed": "#DEC7C6",
  "bg-warning-solid": palette["red-600"],
  /** red-900 + black-alpha-300 */
  "bg-warning-solid-pressed": "#5E1614",

  "border-neutral-primary": palette["black-alpha-500"],
  "border-neutral-secondary": palette["black-alpha-400"],
  "border-neutral-tertiary": palette["black-alpha-300"],
  "border-neutral-disabled": palette["black-alpha-200"],
  "border-neutral-inverse-primary": palette["white-alpha-500"],
  "border-neutral-inverse-secondary": palette["white-alpha-400"],
  "border-neutral-inverse-tertiary": palette["white-alpha-300"],
  "border-neutral-inverse-disabled": palette["white-alpha-200"],
  "border-brand-weak": palette["primary-300"],
  "border-brand-solid": palette["primary-600"],
  "border-informative-weak": palette["primary-300"],
  "border-informative-solid": palette["primary-600"],
  "border-positive-weak": palette["green-300"],
  "border-positive-solid": palette["green-600"],
  "border-warning-weak": palette["red-300"],
  "border-warning-solid": palette["red-600"],
} as const;

const fontWeight = { regular: 400, medium: 500, bold: 700 } as const;

type TypographyStyle = {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: (typeof fontWeight)[keyof typeof fontWeight];
};

const t = (
  fontSize: number,
  lineHeight: number,
  letterSpacing: number,
  weight: keyof typeof fontWeight,
): TypographyStyle => ({ fontSize, lineHeight, letterSpacing, fontWeight: fontWeight[weight] });

/**
 * Figma 텍스트 스타일 (Figma 이름 + 크기). 모든 값은 px.
 * Figma 이름만으로는 겹치는 것(body1_m 16/14 등)이 있어 코드에서는 크기를 붙여 구분한다.
 * 크기·행간·자간을 직접 넣지 말고 이 스타일 중에서 고른다 (Figma Type Style 규칙).
 */
const typography = {
  head1_b_44: t(44, 57, -0.44, "bold"),
  head2_b_36: t(36, 47, -0.36, "bold"),
  head3_b_32: t(32, 42, -0.32, "bold"),
  title1_b_28: t(28, 39, -0.28, "bold"),
  title2_b_24: t(24, 34, -0.24, "bold"),
  title3_b_20: t(20, 28, -0.2, "bold"),
  title4_b_18: t(18, 25, -0.18, "bold"),
  title5_b_16: t(16, 22, -0.16, "bold"),
  sub1_m_24: t(24, 34, -0.24, "medium"),
  sub2_m_20: t(20, 28, -0.2, "medium"),
  sub3_m_18: t(18, 25, -0.18, "medium"),
  sub4_b_14: t(14, 20, -0.14, "bold"),
  body1_m_16: t(16, 24, -0.16, "medium"),
  body1_m_14: t(14, 20, -0.14, "medium"),
  body2_r_16: t(16, 24, -0.16, "regular"),
  body2_r_14: t(14, 20, -0.14, "regular"),
  caption1_m_12: t(12, 16, 0, "medium"),
  caption2_r_12: t(12, 16, 0, "regular"),
  caption1_r_10: t(10, 16, 0, "regular"),
} as const satisfies Record<string, TypographyStyle>;

export const tokens = {
  palette,
  color,
  font: {
    family: "Spoqa Han Sans Neo",
    weight: fontWeight,
  },
  typography,
  /** px. pill은 완전히 둥근 모서리 */
  radius: {
    0: 0,
    4: 4,
    8: 8,
    12: 12,
    16: 16,
    20: 20,
    24: 24,
    28: 28,
    32: 32,
    36: 36,
    40: 40,
    pill: 9999,
  },
  /** px. 숫자 키는 Base spacing, 이름 키는 Semantic spacing */
  spacing: {
    2: 2,
    4: 4,
    6: 6,
    8: 8,
    10: 10,
    12: 12,
    16: 16,
    20: 20,
    24: 24,
    28: 28,
    32: 32,
    40: 40,
    48: 48,
    56: 56,
    64: 64,
    "side-margin": 20,
    "top-margin": 24,
    "bottom-margin": 24,
    "section-gap": 32,
    "content-gap": 16,
    "element-gap": 8,
    "bottom-nav-side-margin": 8,
    "bottom-nav-bottom-margin": 16,
    "bottom-nav-content-padding": 16,
  },
  /** px. 선 두께 */
  stroke: {
    0: 0,
    1: 1,
    "1_2": 1.2,
    "1_5": 1.5,
  },
  /** CSS box-shadow 문법. 웹 box-shadow와 RN boxShadow 스타일에 그대로 쓴다. */
  shadow: {
    normal:
      "0px 0px 1px 0px rgba(0, 0, 0, 0.08), 0px 0px 1px 0px rgba(0, 0, 0, 0.08), 0px 1px 2px 0px rgba(0, 0, 0, 0.12)",
    strong:
      "0px 0px 1px 0px rgba(0, 0, 0, 0.08), 0px 1px 4px 0px rgba(0, 0, 0, 0.08), 0px 2px 8px 0px rgba(0, 0, 0, 0.12)",
  },
} as const;

export type ColorToken = keyof typeof color;
export type TypographyVariant = keyof typeof typography;
