"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

import { resolveDashboardBreadcrumbs } from "@/constants/dashboard-navigation";
import type { UserRole } from "@/types";

export interface DashboardBreadcrumbsProps {
  role: UserRole;
}

export function DashboardBreadcrumbs({ role }: DashboardBreadcrumbsProps) {
  const pathname = usePathname();
  const crumbs = resolveDashboardBreadcrumbs(pathname, role);

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          const hideOnTinyMobile =
            crumbs.length > 2 && index === 1 ? "hidden sm:inline-flex" : "inline-flex";

          return (
            <li
              key={`${crumb.label}-${index}`}
              className={`${hideOnTinyMobile} min-w-0 items-center gap-1.5`}
            >
              {index > 0 ? (
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              ) : null}

              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="truncate font-semibold text-foreground"
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
