"use client";

import { cn } from "../cn";
import type { ButtonProps, ButtonVariant } from "./types";

type WebButtonProps = ButtonProps & {
  className?: string;
};

const variantClass: Record<ButtonVariant, string> = {
  primary: "bg-bg-brand-solid text-fg-inverse-primary",
  secondary: "bg-gray-100 text-fg-neutral-primary",
  outline: "border border-fg-neutral-primary bg-bg-surface-primary text-fg-neutral-primary",
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  className,
}: WebButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={cn(
        "flex h-52 w-full items-center justify-center rounded-16 px-16 text-title5_b_16",
        disabled ? "bg-fg-neutral-disabled text-fg-inverse-secondary" : variantClass[variant],
        className,
      )}
    >
      {label}
    </button>
  );
}
