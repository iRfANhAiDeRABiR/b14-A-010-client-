"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { DepartmentIcon } from "@/components/departments/department-icon";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CORE_DEPARTMENT_NAMES,
  resolveDepartmentVisual,
} from "@/constants/departments";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import type { MedicalDepartment } from "@/features/departments/types/department.types";
import { cn } from "@/lib/utils";

const ALL_DEPARTMENTS_VALUE = "__all__";
const INITIAL_VISIBLE_COUNT = 8;

export interface DepartmentFilterProps {
  value?: string;
  onChange: (department: string | undefined) => void;
  idPrefix?: string;
}

export function DepartmentFilter({
  value,
  onChange,
  idPrefix = "dept",
}: DepartmentFilterProps) {
  const { departments, isPending } = useDepartments();
  const [expanded, setExpanded] = React.useState(false);

  const options = React.useMemo<MedicalDepartment[]>(() => {
    if (departments.length > 0) {
      return departments;
    }

    return CORE_DEPARTMENT_NAMES.map((name) => {
      const slug = name.toLowerCase().replace(/\s+/g, "-");
      return {
        id: `fallback-dept-${slug}`,
        name,
        slug,
        description: "",
        isActive: true,
      };
    });
  }, [departments]);

  const selectedValue = React.useMemo(() => {
    if (!value) {
      return ALL_DEPARTMENTS_VALUE;
    }

    const lowered = value.trim().toLowerCase();
    const matched = options.find(
      (dept) =>
        dept.name.toLowerCase() === lowered ||
        dept.slug.toLowerCase() === lowered.replace(/\s+/g, "-")
    );

    return matched ? matched.name : value;
  }, [options, value]);

  const visibleOptions =
    expanded || options.length <= INITIAL_VISIBLE_COUNT
      ? options
      : options.slice(0, INITIAL_VISIBLE_COUNT);

  if (isPending && departments.length === 0) {
    return (
      <div className="space-y-2.5 py-1" aria-label="Loading departments">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-7 w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="sr-only">Filter by medical department</legend>
      <RadioGroup
        value={selectedValue}
        onValueChange={(next) => {
          onChange(next === ALL_DEPARTMENTS_VALUE ? undefined : next);
        }}
        className="gap-1.5"
      >
        <label
          htmlFor={`${idPrefix}-all`}
          className={cn(
            "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted/60",
            selectedValue === ALL_DEPARTMENTS_VALUE &&
              "bg-accent/70 font-medium text-accent-foreground"
          )}
        >
          <RadioGroupItem
            id={`${idPrefix}-all`}
            value={ALL_DEPARTMENTS_VALUE}
          />
          <span className="flex-1 truncate">All Departments</span>
        </label>

        {visibleOptions.map((dept) => {
          const itemId = `${idPrefix}-${dept.slug}`;
          const visual = resolveDepartmentVisual(dept);
          const isSelected = selectedValue === dept.name;

          return (
            <label
              key={dept.id}
              htmlFor={itemId}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted/60",
                isSelected && "bg-accent/70 font-medium text-accent-foreground"
              )}
            >
              <RadioGroupItem id={itemId} value={dept.name} />
              <DepartmentIcon
                iconKey={visual.iconKey}
                accentKey={visual.accentKey}
                size="sm"
              />
              <span className="min-w-0 flex-1 truncate">{dept.name}</span>
              {typeof dept.doctorCount === "number" &&
              Number.isFinite(dept.doctorCount) ? (
                <span className="shrink-0 text-xs text-muted-foreground">
                  {dept.doctorCount}
                </span>
              ) : null}
            </label>
          );
        })}
      </RadioGroup>

      {options.length > INITIAL_VISIBLE_COUNT ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2 pt-1 text-xs font-medium text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          {expanded ? (
            <>
              <span>Show fewer departments</span>
              <ChevronUp className="size-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>
                Show {options.length - INITIAL_VISIBLE_COUNT} more departments
              </span>
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      ) : null}
    </fieldset>
  );
}
