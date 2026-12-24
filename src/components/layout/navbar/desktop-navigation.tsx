"use client";

import { LayoutGroup } from "motion/react";

import { NavLink } from "@/components/layout/navbar/nav-link";
import { MAIN_NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/utils";

export interface DesktopNavigationProps {
  className?: string;
}

export function DesktopNavigation({ className }: DesktopNavigationProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className={cn("hidden xl:flex xl:items-center", className)}
    >
      <LayoutGroup id="caresync-desktop-nav">
        <ul className="flex items-center gap-1">
          {MAIN_NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <NavLink item={item} />
            </li>
          ))}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
