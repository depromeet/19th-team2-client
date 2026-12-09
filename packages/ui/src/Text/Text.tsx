import type { TypographyVariant } from "@team2/shared";
import { cn } from "../cn";
import type { TextColor, TextProps } from "./types";

type WebTextProps = TextProps & {
  as?: "p" | "span" | "h1" | "h2" | "h3" | "label";
  className?: string;
};

// Tailwind가 소스에서 클래스 이름을 찾을 수 있도록 문자열을 그대로 둔다.
const variantClass: Record<TypographyVariant, string> = {
  display1_b_60: "text-display1_b_60",
  head1_b_44: "text-head1_b_44",
  head2_b_36: "text-head2_b_36",
  head3_b_32: "text-head3_b_32",
  title1_b_28: "text-title1_b_28",
  title2_b_24: "text-title2_b_24",
  title3_b_20: "text-title3_b_20",
  title4_b_18: "text-title4_b_18",
  title5_b_16: "text-title5_b_16",
  sub1_m_18: "text-sub1_m_18",
  sub2_b_15: "text-sub2_b_15",
  sub3_b_14: "text-sub3_b_14",
  body1_m_16: "text-body1_m_16",
  body2_m_15: "text-body2_m_15",
  body3_m_14: "text-body3_m_14",
  body4_r_16: "text-body4_r_16",
  body5_r_15: "text-body5_r_15",
  body6_r_14: "text-body6_r_14",
  caption1_b_13: "text-caption1_b_13",
  caption2_b_12: "text-caption2_b_12",
  caption3_m_13: "text-caption3_m_13",
  caption4_m_12: "text-caption4_m_12",
  caption5_r_13: "text-caption5_r_13",
  caption6_r_12: "text-caption6_r_12",
};

const colorClass: Record<TextColor, string> = {
  "fg-neutral-primary": "text-fg-neutral-primary",
  "fg-neutral-secondary": "text-fg-neutral-secondary",
  "fg-neutral-tertiary": "text-fg-neutral-tertiary",
  "fg-neutral-disabled": "text-fg-neutral-disabled",
  "fg-inverse-primary": "text-fg-inverse-primary",
  "fg-inverse-secondary": "text-fg-inverse-secondary",
  "fg-inverse-tertiary": "text-fg-inverse-tertiary",
  "fg-inverse-disabled": "text-fg-inverse-disabled",
  "fg-brand-primary": "text-fg-brand-primary",
  "fg-brand-contrast": "text-fg-brand-contrast",
  "fg-informative-primary": "text-fg-informative-primary",
  "fg-informative-contrast": "text-fg-informative-contrast",
  "fg-positive-primary": "text-fg-positive-primary",
  "fg-positive-contrast": "text-fg-positive-contrast",
  "fg-warning-primary": "text-fg-warning-primary",
  "fg-warning-contrast": "text-fg-warning-contrast",
};

const alignClass = { left: "text-left", center: "text-center", right: "text-right" } as const;

export function Text({
  variant,
  color = "fg-neutral-primary",
  align,
  children,
  as: Component = "p",
  className,
}: WebTextProps) {
  return (
    <Component
      className={cn(
        variantClass[variant],
        colorClass[color],
        align && alignClass[align],
        className,
      )}
    >
      {children}
    </Component>
  );
}
