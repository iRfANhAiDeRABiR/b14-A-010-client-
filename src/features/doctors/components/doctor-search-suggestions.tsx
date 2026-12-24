"use client";

import { Building2, Loader2, Stethoscope, UserRound } from "lucide-react";

import type { DoctorSuggestionsData } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

export type FlattenedSuggestionItem =
  | {
      id: string;
      group: "department";
      label: string;
      sublabel: string;
      value: string;
    }
  | {
      id: string;
      group: "doctor";
      label: string;
      sublabel: string;
      doctorId: string;
    }
  | {
      id: string;
      group: "condition";
      label: string;
      sublabel: string;
      value: string;
    };

export function flattenDoctorSuggestions(
  data: DoctorSuggestionsData
): FlattenedSuggestionItem[] {
  const items: FlattenedSuggestionItem[] = [];

  for (const dept of data.departments) {
    items.push({
      id: `suggestion-dept-${dept.slug}`,
      group: "department",
      label: dept.name,
      sublabel: "Medical Department",
      value: dept.name,
    });
  }

  for (const doc of data.doctors) {
    items.push({
      id: `suggestion-doc-${doc.id}`,
      group: "doctor",
      label: doc.fullName,
      sublabel: `${doc.departmentName} · ${doc.city}`,
      doctorId: doc.id,
    });
  }

  for (const cond of data.conditions) {
    items.push({
      id: `suggestion-cond-${cond.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      group: "condition",
      label: cond.label,
      sublabel: cond.department
        ? `Condition · ${cond.department}`
        : "Medical Condition",
      value: cond.label,
    });
  }

  return items;
}

export interface DoctorSearchSuggestionsProps {
  listboxId: string;
  items: FlattenedSuggestionItem[];
  activeIndex: number;
  isLoading: boolean;
  onSelect: (item: FlattenedSuggestionItem) => void;
  onHighlight: (index: number) => void;
}

export function DoctorSearchSuggestions({
  listboxId,
  items,
  activeIndex,
  isLoading,
  onSelect,
  onHighlight,
}: DoctorSearchSuggestionsProps) {
  if (!isLoading && items.length === 0) {
    return null;
  }

  const departmentItems = items.filter((item) => item.group === "department");
  const doctorItems = items.filter((item) => item.group === "doctor");
  const conditionItems = items.filter((item) => item.group === "condition");

  const indexById = new Map(items.map((item, idx) => [item.id, idx]));

  const renderGroup = (
    heading: string,
    groupItems: FlattenedSuggestionItem[]
  ) => {
    if (groupItems.length === 0) {
      return null;
    }

    return (
      <div role="group" aria-label={heading} className="py-1 first:pt-0">
        <p className="px-3 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {heading}
        </p>
        {groupItems.map((item) => {
          const itemIndex = indexById.get(item.id) ?? -1;
          const isActive = itemIndex === activeIndex;

          return (
            <div
              key={item.id}
              id={item.id}
              role="option"
              aria-selected={isActive}
              onMouseEnter={() => onHighlight(itemIndex)}
              onMouseDown={(event) => {
                event.preventDefault();
                onSelect(item);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-popover-foreground hover:bg-muted/70"
              )}
            >
              {item.group === "doctor" ? (
                <UserRound
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : item.group === "department" ? (
                <Building2
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <Stethoscope
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.label}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.sublabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      id={listboxId}
      role="listbox"
      aria-label="Specialist search suggestions"
      className="absolute right-0 left-0 z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
    >
      {isLoading && items.length === 0 ? (
        <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin text-primary" aria-hidden="true" />
          <span>Finding matching specialties and doctors…</span>
        </div>
      ) : (
        <>
          {renderGroup("Specialties", departmentItems)}
          {renderGroup("Doctors", doctorItems)}
          {renderGroup("Conditions", conditionItems)}
        </>
      )}
    </div>
  );
}
