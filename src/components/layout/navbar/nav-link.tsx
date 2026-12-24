"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

import { NavIcon } from "@/components/layout/navbar/nav-icon";
import { isNavRouteActive } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

export interface NavLinkProps {
  item: NavItem;
  className?: string;
}

export function NavLink({ item, className }: NavLinkProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const isActive = isNavRouteActive(pathname, item.href, item.matchMode);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
        item.highlight
          ? isActive
            ? "bg-accent text-accent-foreground"
            : "text-foreground/90 hover:bg-accent/80 hover:text-accent-foreground"
          : isActive
            ? "text-primary"
            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
        className
      )}
    >
      {item.highlight ? (
        <NavIcon
          name={item.icon}
          className={cn(
            "size-3.5 transition-transform duration-200 group-hover:scale-105",
            isActive ? "text-primary" : "text-accent-brand"
          )}
        />
      ) : null}

      <span>{item.label}</span>

      {isActive ? (
        <motion.span
          layoutId="caresync-navbar-active-indicator"
          aria-hidden="true"
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 460, damping: 36 }
          }
          className="absolute right-2.5 bottom-0.5 left-2.5 h-0.5 rounded-full bg-primary"
        />
      ) : null}
    </Link>
  );
}
