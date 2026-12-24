"use client";

import { Hospital, Sparkles, Video } from "lucide-react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CONSULTATION_MODE_OPTIONS } from "@/constants/doctor-filters";
import type { ConsultationMode } from "@/types";
import { cn } from "@/lib/utils";

export interface ConsultationModeFilterProps {
  value?: ConsultationMode;
  onChange: (mode: ConsultationMode | undefined) => void;
  idPrefix?: string;
}

export function ConsultationModeFilter({
  value,
  onChange,
  idPrefix = "mode",
}: ConsultationModeFilterProps) {
  const selectedValue = value ?? "all";

  return (
    <fieldset className="space-y-1.5">
      <legend className="sr-only">Filter by consultation mode</legend>
      <RadioGroup
        value={selectedValue}
        onValueChange={(next) => {
          onChange(next === "all" ? undefined : (next as ConsultationMode));
        }}
        className="gap-1.5"
      >
        {CONSULTATION_MODE_OPTIONS.map((option) => {
          const itemId = `${idPrefix}-${option.value.toLowerCase()}`;
          const isSelected = selectedValue === option.value;

          return (
            <label
              key={option.value}
              htmlFor={itemId}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted/60",
                isSelected && "bg-accent/70 font-medium text-accent-foreground"
              )}
            >
              <RadioGroupItem id={itemId} value={option.value} />
              {option.value === "Online" ? (
                <Video
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : option.value === "In-Person" ? (
                <Hospital
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <Sparkles
                  className="size-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>{option.label}</span>
            </label>
          );
        })}
      </RadioGroup>
    </fieldset>
  );
}
