"use client";

import { DepartmentIcon } from "@/components/departments/department-icon";
import { ADMIN_DEPARTMENT_ICON_OPTIONS } from "@/constants/admin";
import type {
  DepartmentAccentKey,
  DepartmentIconKey,
} from "@/features/departments/types/department.types";
import { cn } from "@/lib/utils";

export interface DepartmentIconPickerProps {
  value: string;
  onChange: (iconKey: DepartmentIconKey) => void;
  disabled?: boolean;
}

const ICON_ACCENT_PREVIEW: Record<DepartmentIconKey, DepartmentAccentKey> = {
  "heart-pulse": "rose",
  brain: "violet",
  baby: "sky",
  sparkles: "amber",
  bone: "indigo",
  stethoscope: "teal",
  activity: "teal",
  eye: "sky",
  "shield-plus": "teal",
};

export function DepartmentIconPicker({
  value,
  onChange,
  disabled = false,
}: DepartmentIconPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose department icon"
      className="grid grid-cols-3 gap-2"
    >
      {ADMIN_DEPARTMENT_ICON_OPTIONS.map((option) => {
        const isSelected = value === option.key;
        const accent = ICON_ACCENT_PREVIEW[option.key] ?? "teal";

        return (
          <button
            key={option.key}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onChange(option.key)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50",
              isSelected
                ? "border-primary bg-accent/60 font-semibold text-foreground shadow-2xs"
                : "border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            <DepartmentIcon
              iconKey={option.key}
              accentKey={accent}
              size="sm"
            />
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
