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

  "gray-50": "#F7F7F8",
  // Figma에서 빠졌지만 아직 이전(밝은) 화면이 쓰는 값
  "gray-70": "#F3F3F3",
  "gray-100": "#EAEAEB",
  "gray-200": "#CECED0",
  "gray-300": "#AFAFB1",
  "gray-400": "#8E8E91",
  "gray-500": "#6C6B6F",
  "gray-600": "#4A494D",
  "gray-700": "#2A292E",
  "gray-800": "#212024",
  "gray-900": "#18181A",
  "gray-1000": "#121213",

  "primary-50": "#F0E9FF",
  "primary-100": "#CFBCFF",
  "primary-200": "#B89CFF",
  "primary-300": "#976EFF",
  "primary-400": "#8352FF",
  "primary-500": "#7933FB",
  "primary-600": "#6523E8",
  "primary-700": "#4C1CB5",
  "primary-800": "#37158C",
  "primary-900": "#2A106B",

  // Figma에서 빠진 secondary. 이전 미션 화면이 쓰고 있어 그 화면을 새 시안으로 바꿀 때 지운다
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

  "green-50": "#E5FCF2",
  "green-100": "#C7F6E2",
  "green-200": "#98ECC9",
  "green-300": "#67DDAA",
  "green-400": "#41CA90",
  "green-500": "#29AF76",
  "green-600": "#19875B",
  "green-700": "#156646",
  "green-800": "#124A35",
  "green-900": "#102F25",

  "red-50": "#FFF0F2",
  "red-100": "#FFDFE4",
  "red-200": "#FFC0CA",
  "red-300": "#FF99AA",
  "red-400": "#FF778E",
  "red-500": "#F15472",
  "red-600": "#D53656",
  "red-700": "#A52743",
  "red-800": "#751E33",
  "red-900": "#461521",

  // common/black + 불투명도 (5% ~ 88%)
  "black-alpha-50": "#0000000D",
  "black-alpha-100": "#00000014",
  "black-alpha-200": "#0000001F",
  "black-alpha-300": "#0000002E",
  "black-alpha-400": "#0000003D",
  "black-alpha-500": "#00000052",
  "black-alpha-600": "#00000070",
  "black-alpha-700": "#0000008F",
  "black-alpha-800": "#000000B8",
  "black-alpha-900": "#000000E0",

  // common/white + 불투명도 (5% ~ 96%)
  "white-alpha-50": "#FFFFFF0D",
  "white-alpha-100": "#FFFFFF14",
  "white-alpha-200": "#FFFFFF1F",
  "white-alpha-300": "#FFFFFF2E",
  "white-alpha-400": "#FFFFFF3D",
  "white-alpha-500": "#FFFFFF52",
  "white-alpha-600": "#FFFFFF70",
  "white-alpha-700": "#FFFFFF8F",
  "white-alpha-800": "#FFFFFFB8",
  "white-alpha-900": "#FFFFFFE0",
  "white-alpha-1000": "#FFFFFFF5",

  // #A18EFF + 불투명도 (5% ~ 88%)
  "primary-alpha-50": "#A18EFF0D",
  "primary-alpha-100": "#A18EFF14",
  "primary-alpha-200": "#A18EFF1F",
  "primary-alpha-300": "#A18EFF2E",
  "primary-alpha-400": "#A18EFF3D",
  "primary-alpha-500": "#A18EFF52",
  "primary-alpha-600": "#A18EFF70",
  "primary-alpha-700": "#A18EFF8F",
  "primary-alpha-800": "#A18EFFB8",
  "primary-alpha-900": "#A18EFFE0",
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
export type PaletteToken = keyof typeof palette;
export type TypographyVariant = keyof typeof typography;
