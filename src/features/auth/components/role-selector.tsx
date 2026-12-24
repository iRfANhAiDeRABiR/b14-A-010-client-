"use client";

import * as React from "react";
import { CheckCircle2, Info, Stethoscope, UserRound } from "lucide-react";

import type { PublicRegistrationRole } from "@/features/auth/types/auth.types";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  {
    value: "patient" as const,
    title: "Patient",
    description: "Find specialists and book appointments.",
    icon: UserRound,
  },
  {
    value: "operator" as const,
    title: "Doctor / Provider",
    description: "Manage consultations and patient schedules.",
    icon: Stethoscope,
  },
] as const;

export interface RoleSelectorProps {
  value: PublicRegistrationRole;
  onChange: (role: PublicRegistrationRole) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function RoleSelector({
  value,
  onChange,
  disabled = false,
  error,
  className,
}: RoleSelectorProps) {
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (disabled) {
      return;
    }

    if (
      event.key === "ArrowRight" ||
      event.key === "ArrowDown" ||
      event.key === "ArrowLeft" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();
      const nextIndex = (index + 1) % ROLE_OPTIONS.length;
      onChange(ROLE_OPTIONS[nextIndex].value);
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="radiogroup"
        aria-label="Account role"
        aria-invalid={Boolean(error) || undefined}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {ROLE_OPTIONS.map((option, index) => {
          const isSelected = value === option.value;
          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "group relative flex min-h-[104px] flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-all duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-60",
                isSelected
                  ? "border-primary bg-accent/85 shadow-2xs"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-lg border transition-colors duration-150",
                    isSelected
                      ? "border-primary/25 bg-primary text-primary-foreground"
                      : "border-border bg-muted/60 text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full transition-colors",
                    isSelected
                      ? "text-primary"
                      : "border border-input bg-background"
                  )}
                >
                  {isSelected ? <CheckCircle2 className="size-5" /> : null}
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="block text-sm font-semibold text-foreground">
                  {option.title}
                </span>
                <span className="block text-xs leading-relaxed text-muted-foreground">
                  {option.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {value === "operator" ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-subtle px-3.5 py-3 text-xs leading-relaxed text-info"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Doctor accounts require professional profile completion and
            administrator verification before consultation slots can be
            published.
          </p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
