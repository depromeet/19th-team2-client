"use client";

import { cn } from "../cn";
import type { ButtonProps } from "./types";

type WebButtonProps = ButtonProps & {
  className?: string;
};

export function Button({ label, onPress, disabled, className }: WebButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={cn(
        "flex h-52 w-full items-center justify-center rounded-16 px-16 text-title5_b_16",
        disabled
          ? "bg-fg-neutral-disabled text-fg-inverse-secondary"
          : "bg-fg-neutral-primary text-fg-inverse-primary",
        className,
      )}
    >
      {label}
    </button>
  );
}
