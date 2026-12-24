import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DepartmentIcon } from "@/components/departments/department-icon";
import { Button } from "@/components/ui/button";
import {
  resolveDepartmentAccentKey,
  resolveSafeDepartmentIconKey,
} from "@/constants/admin";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { RecommendedDepartment } from "@/features/ai-assistant/types/ai-chat.types";

export interface RecommendedDepartmentCardProps {
  department: RecommendedDepartment;
}

export function RecommendedDepartmentCard({
  department,
}: RecommendedDepartmentCardProps) {
  const safeIcon = resolveSafeDepartmentIconKey(department.icon);
  const accentKey = resolveDepartmentAccentKey(safeIcon);
  const filterHref = ROUTE_HELPERS.doctorsByDepartment(department.name);

  return (
    <div className="rounded-xl border border-primary/20 bg-card p-4 shadow-2xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <DepartmentIcon
            iconKey={safeIcon}
            accentKey={accentKey}
            size="sm"
          />
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
              Recommended Department
            </p>
            <h4 className="font-heading text-sm font-semibold text-foreground">
              {department.name}
            </h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {department.reason}
            </p>
          </div>
        </div>

        <Button asChild size="sm" variant="outline" className="shrink-0">
          <Link href={filterHref}>
            <span>Explore Specialists</span>
            <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <p className="mt-2.5 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
        Department suggestions support specialist discovery and do not represent
        a clinical diagnosis.
      </p>
    </div>
  );
}
