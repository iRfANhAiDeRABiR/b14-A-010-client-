"use client";

import Link from "next/link";

import { POPULAR_SPECIALTY_NAMES } from "@/constants/departments";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { cn } from "@/lib/utils";

export interface PopularSpecialtiesProps {
  className?: string;
}

export function PopularSpecialties({ className }: PopularSpecialtiesProps) {
  const { departments } = useDepartments();

  const specialtyNames =
    departments.length > 0
      ? departments
          .filter((dept) =>
            POPULAR_SPECIALTY_NAMES.some(
              (target) => target.toLowerCase() === dept.name.toLowerCase()
            )
          )
          .map((dept) => dept.name)
      : [];

  const displayNames =
    specialtyNames.length > 0 ? specialtyNames : [...POPULAR_SPECIALTY_NAMES];

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-2 text-xs sm:text-sm",
        className
      )}
    >
      <span className="font-medium text-muted-foreground">
        Popular searches:
      </span>

      <ul className="flex flex-wrap items-center gap-1.5">
        {displayNames.map((name) => (
          <li key={name}>
            <Link
              href={ROUTE_HELPERS.doctorsByDepartment(name)}
              className="inline-flex min-h-7 items-center rounded-lg border border-border/80 bg-card/85 px-2.5 py-1 text-xs font-medium text-foreground/85 transition-colors duration-150 outline-none hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
