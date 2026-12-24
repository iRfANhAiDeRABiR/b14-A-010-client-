"use client";

import { Check, Hospital, Video } from "lucide-react";

import type { ConsultationMode } from "@/types";
import { cn } from "@/lib/utils";

export interface ConsultationModeSelectorProps {
  supportedModes: readonly ConsultationMode[];
  selectedMode: ConsultationMode;
  onSelectMode: (mode: ConsultationMode) => void;
}

const MODE_META: Record<
  ConsultationMode,
  { label: string; description: string; icon: typeof Hospital }
> = {
  "In-Person": {
    label: "In-Person",
    description: "Visit the doctor's clinic",
    icon: Hospital,
  },
  Online: {
    label: "Online",
    description: "Consult remotely via video",
    icon: Video,
  },
};

export function ConsultationModeSelector({
  supportedModes,
  selectedMode,
  onSelectMode,
}: ConsultationModeSelectorProps) {
  const uniqueModes = Array.from(new Set(supportedModes));

  if (uniqueModes.length === 0) {
    return null;
  }

  if (uniqueModes.length === 1) {
    const onlyMode = uniqueModes[0];
    const meta = MODE_META[onlyMode];
    const Icon = meta.icon;

    return (
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Consultation Type
        </p>
        <div className="flex items-center gap-3 rounded-xl border border-primary/35 bg-accent/60 px-3.5 py-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{meta.label}</p>
            <p className="text-xs text-muted-foreground">{meta.description}</p>
          </div>
          <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Choose Consultation Type
      </legend>

      <div
        role="radiogroup"
        aria-label="Choose consultation type"
        className="grid grid-cols-2 gap-2.5"
      >
        {uniqueModes.map((mode) => {
          const meta = MODE_META[mode];
          const Icon = meta.icon;
          const isSelected = selectedMode === mode;

          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectMode(mode)}
              className={cn(
                "relative flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                isSelected
                  ? "border-primary bg-accent/70 shadow-2xs"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isSelected ? "text-primary" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
                {isSelected ? (
                  <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-2.5" aria-hidden="true" />
                  </span>
                ) : null}
              </div>
              <span className="text-sm font-semibold text-foreground">
                {meta.label}
              </span>
              <span className="text-[11px] leading-snug text-muted-foreground">
                {meta.description}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
