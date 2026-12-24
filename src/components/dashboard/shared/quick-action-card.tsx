import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface QuickActionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  disabled?: boolean;
  disabledBadge?: string;
  className?: string;
}

export function QuickActionCard({
  icon: Icon,
  title,
  description,
  href,
  disabled = false,
  disabledBadge = "Upcoming",
  className,
}: QuickActionCardProps) {
  if (disabled || !href) {
    return (
      <div
        aria-disabled="true"
        className={cn(
          "flex h-full flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-muted/25 p-5 opacity-75",
          className
        )}
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium text-muted-foreground"
            >
              {disabledBadge}
            </Badge>
          </div>
          <div className="space-y-1">
            <h3 className="font-heading text-sm font-semibold text-foreground">
              {title}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-all duration-150 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-xs focus-visible:ring-3 focus-visible:ring-ring/30",
        className
      )}
    >
      <div className="space-y-2.5">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h3 className="font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
        <span>Open</span>
        <ArrowRight
          className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
