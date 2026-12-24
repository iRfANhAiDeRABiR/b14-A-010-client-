"use client";

import { usePathname } from "next/navigation";

import { SidebarNavItem } from "@/components/dashboard/layout/sidebar-nav-item";
import { isDashboardNavItemActive } from "@/constants/dashboard-navigation";
import { cn } from "@/lib/utils";
import type { DashboardNavGroup } from "@/types/dashboard";

export interface SidebarNavigationProps {
  groups: readonly DashboardNavGroup[];
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function SidebarNavigation({
  groups,
  collapsed = false,
  onNavigate,
  className,
}: SidebarNavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard navigation"
      className={cn("space-y-5", className)}
    >
      {groups.map((group) => (
        <div key={group.label} className="space-y-1">
          {!collapsed ? (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
              {group.label}
            </p>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto my-2 h-px w-6 bg-border/70 first:hidden"
            />
          )}

          <ul className="space-y-1">
            {group.items.map((item) => (
              <li key={`${group.label}-${item.href}`}>
                <SidebarNavItem
                  item={item}
                  isActive={isDashboardNavItemActive(pathname, item)}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
