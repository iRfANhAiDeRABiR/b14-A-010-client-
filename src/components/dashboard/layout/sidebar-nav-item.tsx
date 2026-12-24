"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DashboardNavItem } from "@/types/dashboard";

export interface SidebarNavItemProps {
  item: DashboardNavItem;
  isActive: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNavItem({
  item,
  isActive,
  collapsed = false,
  onNavigate,
}: SidebarNavItemProps) {
  const Icon = item.icon;

  const baseClass = cn(
    "group relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
    collapsed && "justify-center px-0",
    !item.available &&
      "cursor-not-allowed text-muted-foreground/60",
    item.available &&
      !isActive &&
      "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
    item.available &&
      isActive &&
      "bg-accent font-semibold text-accent-foreground"
  );

  const inner = (
    <>
      {item.available && isActive ? (
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-primary"
        />
      ) : null}

      <Icon
        className={cn(
          "size-[19px] shrink-0",
          isActive && item.available
            ? "text-primary"
            : item.available
              ? "text-muted-foreground group-hover:text-foreground"
              : "text-muted-foreground/50"
        )}
        aria-hidden="true"
      />

      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>

          {!item.available ? (
            <span className="shrink-0 rounded-md border border-border/70 bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Soon
            </span>
          ) : typeof item.badgeCount === "number" && item.badgeCount > 0 ? (
            <Badge
              variant="secondary"
              className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] font-semibold"
            >
              {item.badgeCount}
            </Badge>
          ) : null}
        </>
      ) : (
        <span className="sr-only">
          {item.available ? item.label : `${item.label} (Coming soon)`}
        </span>
      )}
    </>
  );

  const element = item.available ? (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      onClick={onNavigate}
      className={baseClass}
    >
      {inner}
    </Link>
  ) : (
    <span
      aria-disabled="true"
      title={`${item.label} — available in an upcoming CareSync module`}
      className={baseClass}
    >
      {inner}
    </span>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{element}</TooltipTrigger>
        <TooltipContent side="right">
          {item.available ? item.label : `${item.label} (Coming soon)`}
        </TooltipContent>
      </Tooltip>
    );
  }

  return element;
}
