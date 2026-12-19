import type { TypographyVariant } from "@team2/shared";
import { cn } from "../cn";
import { resolveColor, type TextColor, type TextProps } from "./types";

type WebTextProps = TextProps & {
  as?: "p" | "span" | "h1" | "h2" | "h3" | "label";
  className?: string;
};

// Tailwind가 소스에서 클래스 이름을 찾을 수 있도록 문자열을 그대로 둔다.
const variantClass: Record<TypographyVariant, string> = {
  head1_b_44: "text-head1_b_44",
  head2_b_36: "text-head2_b_36",
  head3_b_32: "text-head3_b_32",
  title1_b_28: "text-title1_b_28",
  title2_b_24: "text-title2_b_24",
  title3_b_20: "text-title3_b_20",
  title4_b_18: "text-title4_b_18",
  title5_b_16: "text-title5_b_16",
  sub1_m_24: "text-sub1_m_24",
  sub2_m_20: "text-sub2_m_20",
  sub3_m_18: "text-sub3_m_18",
  sub4_b_14: "text-sub4_b_14",
  body1_m_16: "text-body1_m_16",
  body1_m_14: "text-body1_m_14",
  body2_r_16: "text-body2_r_16",
  body2_r_14: "text-body2_r_14",
  caption1_m_12: "text-caption1_m_12",
  caption2_r_12: "text-caption2_r_12",
  caption1_r_10: "text-caption1_r_10",
};

const colorClass: Partial<Record<TextColor, string>> = {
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
  "fg-secondary-primary": "text-fg-secondary-primary",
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
      // palette 색은 Tailwind 클래스 목록에 없어서 style로 넣는다.
      style={colorClass[color] ? undefined : { color: resolveColor(color) }}
    >
      {children}
    </Component>
  );
}
