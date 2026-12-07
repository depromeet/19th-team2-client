"use client";

import { cn } from "../cn";
import { Icon } from "../Icon/Icon";
import { Text } from "../Text/Text";
import type { SelectCardProps } from "./types";

type WebSelectCardProps = SelectCardProps & {
  className?: string;
};

export function SelectCard({
  title,
  description,
  icon,
  selected,
  onPress,
  className,
}: WebSelectCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPress}
      className={cn(
        "flex w-full items-center justify-between gap-8 rounded-20 bg-bg-surface-primary p-16 text-left",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-8">
        {icon}
        <span className="flex min-w-0 flex-col gap-2">
          <Text as="span" variant="body3_m_14">
            {title}
          </Text>
          {description ? (
            <Text as="span" variant="caption6_r_12" color="fg-neutral-tertiary">
              {description}
            </Text>
          ) : null}
        </span>
      </span>
      <span
        className={cn(
          "flex size-24 shrink-0 items-center justify-center rounded-pill",
          selected ? "bg-fg-neutral-primary" : "bg-black-alpha-300",
        )}
      >
        <Icon name={selected ? "check-inverse" : "check-muted"} />
      </span>
    </button>
  );
}
