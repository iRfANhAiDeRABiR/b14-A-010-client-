import * as React from "react";

import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  titleId?: string;
  description?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  titleId,
  description,
  align = "left",
  action,
  as: HeadingTag = "h2",
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isCentered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn("space-y-2.5", isCentered ? "max-w-2xl" : "max-w-2xl")}>
        {eyebrow ? (
          <p className="inline-flex items-center rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-semibold tracking-wide text-accent-foreground uppercase">
            {eyebrow}
          </p>
        ) : null}

        <HeadingTag
          id={titleId}
          className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-semibold tracking-tight text-foreground text-balance"
        >
          {title}
        </HeadingTag>

        {description ? (
          <p className="text-base leading-relaxed text-muted-foreground text-pretty">
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <div className={cn("shrink-0", isCentered ? "pt-1" : "sm:pb-1")}>
          {action}
        </div>
      ) : null}
    </div>
  );
}
