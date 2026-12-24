import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { DepartmentIcon } from "@/components/departments/department-icon";
import { resolveDepartmentVisual } from "@/constants/departments";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { MedicalDepartment } from "@/features/departments/types/department.types";
import { cn } from "@/lib/utils";

export interface DepartmentCardProps {
  department: MedicalDepartment;
  className?: string;
}

function formatSpecialistCount(count: number): string {
  if (count <= 0) {
    return "No specialists listed yet";
  }

  return count === 1 ? "1 specialist" : `${count} specialists`;
}

export function DepartmentCard({ department, className }: DepartmentCardProps) {
  const visual = resolveDepartmentVisual(department);
  const href = ROUTE_HELPERS.doctorsByDepartment(department.name);
  const hasDoctorCount =
    typeof department.doctorCount === "number" &&
    Number.isFinite(department.doctorCount);

  return (
    <Link
      href={href}
      className={cn(
        "group/dept-card flex h-full flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/35",
        className
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <DepartmentIcon
            iconKey={visual.iconKey}
            accentKey={visual.accentKey}
          />
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover/dept-card:translate-x-0.5 group-hover/dept-card:-translate-y-0.5 group-hover/dept-card:text-primary"
            aria-hidden="true"
          />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-heading text-base leading-snug font-semibold text-card-foreground transition-colors group-hover/dept-card:text-primary">
            {department.name}
          </h3>

          {department.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {department.description}
            </p>
          ) : null}
        </div>
      </div>

      {hasDoctorCount ? (
        <p className="border-t border-border/60 pt-3 text-xs font-medium text-muted-foreground">
          {formatSpecialistCount(department.doctorCount as number)}
        </p>
      ) : null}
    </Link>
  );
}
