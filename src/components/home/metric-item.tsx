import type { LucideIcon } from "lucide-react";

import { AnimatedCounter } from "@/components/home/animated-counter";
import { cn } from "@/lib/utils";

export interface MetricItemProps {
  icon: LucideIcon;
  label: string;
  value: number | null;
  decimals?: number;
  suffix?: string;
  fallbackText?: string;
  sublabel?: string;
  className?: string;
}

export function MetricItem({
  icon: Icon,
  label,
  value,
  decimals = 0,
  suffix = "",
  fallbackText = "—",
  sublabel,
  className,
}: MetricItemProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center space-y-3 px-4 py-2 text-center",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-footer-border bg-footer-surface text-footer-accent"
      >
        <Icon className="size-5" />
      </span>

      <div className="space-y-1">
        <p className="font-heading text-[2rem] leading-none font-bold tracking-tight text-footer-foreground sm:text-[2.5rem] lg:text-[3rem]">
          {value !== null ? (
            <AnimatedCounter
              value={value}
              decimals={decimals}
              suffix={suffix}
            />
          ) : (
            <span>{fallbackText}</span>
          )}
        </p>

        <p className="text-sm font-medium text-footer-muted">{label}</p>

        {sublabel ? (
          <p className="text-xs text-footer-subtle">{sublabel}</p>
        ) : null}
      </div>
    </div>
  );
}
