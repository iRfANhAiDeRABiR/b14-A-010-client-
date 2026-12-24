import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

function renderIcon(icon: EmptyStateProps["icon"]) {
  if (!icon) {
    return null;
  }

  if (React.isValidElement(icon)) {
    return icon;
  }

  const IconComponent = icon as LucideIcon;
  return <IconComponent className="size-6 text-primary" aria-hidden="true" />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  const renderedIcon = renderIcon(icon);

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card text-center",
        compact ? "px-6 py-10" : "px-6 py-14 sm:px-10",
        className
      )}
    >
      {renderedIcon ? (
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-primary/15 bg-accent">
          {renderedIcon}
        </div>
      ) : null}

      <h3 className="text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
        {description}
      </p>

      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
