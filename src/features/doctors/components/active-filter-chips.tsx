"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type {
  ActiveFilterChip,
  ActiveFilterChipKey,
} from "@/features/doctors/utils/doctor-query.utils";

export interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[];
  onRemoveChip: (key: ActiveFilterChipKey) => void;
  onClearAll: () => void;
}

export function ActiveFilterChips({
  chips,
  onRemoveChip,
  onClearAll,
}: ActiveFilterChipsProps) {
  if (chips.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Active filters"
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-xs font-medium text-muted-foreground">
        Active filters:
      </span>

      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={() => onRemoveChip(chip.key)}
            aria-label={chip.removeLabel}
            className="inline-flex size-4 items-center justify-center rounded-full text-accent-foreground/80 transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClearAll}
        className="h-7 px-2.5 text-xs font-medium text-primary hover:bg-accent hover:text-primary"
      >
        Clear All
      </Button>
    </div>
  );
}
