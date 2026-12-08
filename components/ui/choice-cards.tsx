"use client";

import { RadioGroup } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
}

interface ChoiceCardsProps<T extends string> {
  value: T | undefined;
  onValueChange: (value: T) => void;
  choices: Choice<T>[];
  "aria-labelledby"?: string;
  "aria-label"?: string;
  className?: string;
}

/** A radio group drawn as large tappable cards. Arrow keys move between options. */
export function ChoiceCards<T extends string>({
  value,
  onValueChange,
  choices,
  className,
  ...aria
}: ChoiceCardsProps<T>) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(v) => onValueChange(v as T)}
      className={cn("grid gap-3", className)}
      {...aria}
    >
      {choices.map((choice) => (
        <RadioGroup.Item
          key={choice.value}
          value={choice.value}
          className={cn(
            "group flex w-full items-start gap-3 rounded-xl border border-line-strong bg-surface p-4 text-left transition-colors",
            "hover:bg-surface-2 data-[state=checked]:border-primary data-[state=checked]:ring-2 data-[state=checked]:ring-primary/25",
          )}
        >
          <span
            aria-hidden
            className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-line-strong group-data-[state=checked]:border-primary"
          >
            <RadioGroup.Indicator className="size-2.5 rounded-full bg-primary" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center justify-between gap-2 font-medium">
              {choice.title}
              {choice.aside}
            </span>
            {choice.description && <span className="text-sm text-muted">{choice.description}</span>}
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
