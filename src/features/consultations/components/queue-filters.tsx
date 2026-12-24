"use client";

import * as React from "react";
import { RotateCcw, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  QUEUE_APPOINTMENT_STATUS_OPTIONS,
  QUEUE_ATTENDANCE_OPTIONS,
  QUEUE_MODE_OPTIONS,
  QUEUE_PROGRESS_OPTIONS,
} from "@/constants/consultations";
import type {
  AppointmentStatus,
  AttendanceStatus,
  ConsultationMode,
  ConsultationProgress,
} from "@/types";

export interface QueueFiltersProps {
  rawSearch: string;
  progress?: ConsultationProgress;
  attendance?: AttendanceStatus;
  mode?: ConsultationMode;
  status?: Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled">;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onProgressChange: (value: ConsultationProgress | "all") => void;
  onAttendanceChange: (value: AttendanceStatus | "all") => void;
  onModeChange: (value: ConsultationMode | "all") => void;
  onStatusChange: (
    value:
      | Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled">
      | "all"
  ) => void;
  onClearAll: () => void;
}

export function QueueFilters({
  rawSearch,
  progress,
  attendance,
  mode,
  status,
  hasActiveFilters,
  onSearchChange,
  onSearchSubmit,
  onProgressChange,
  onAttendanceChange,
  onModeChange,
  onStatusChange,
  onClearAll,
}: QueueFiltersProps) {
  const searchInputId = React.useId();

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (rawSearch.trim()) {
    activeChips.push({
      label: `Search: "${rawSearch.trim()}"`,
      onClear: () => onSearchChange(""),
    });
  }
  if (progress) {
    activeChips.push({
      label: `Progress: ${progress}`,
      onClear: () => onProgressChange("all"),
    });
  }
  if (attendance) {
    activeChips.push({
      label: `Attendance: ${attendance}`,
      onClear: () => onAttendanceChange("all"),
    });
  }
  if (mode) {
    activeChips.push({
      label: `Mode: ${mode}`,
      onClear: () => onModeChange("all"),
    });
  }
  if (status) {
    activeChips.push({
      label: `Booking: ${status}`,
      onClear: () => onStatusChange("all"),
    });
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Patient or Booking Reference Search (never serialized to URL) */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
          className="md:col-span-4"
        >
          <Label htmlFor={searchInputId} className="sr-only">
            Search patients by name or booking reference
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={searchInputId}
              type="search"
              value={rawSearch}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search patient name or reference..."
              className="h-9 pr-8 pl-9 text-sm"
            />
            {rawSearch ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear patient search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </form>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:col-span-8">
          <Select
            value={progress ?? "all"}
            onValueChange={(val) =>
              onProgressChange(val as ConsultationProgress | "all")
            }
          >
            <SelectTrigger
              aria-label="Filter by consultation progress"
              className="h-9 text-xs"
            >
              <SelectValue placeholder="Progress" />
            </SelectTrigger>
            <SelectContent>
              {QUEUE_PROGRESS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={attendance ?? "all"}
            onValueChange={(val) =>
              onAttendanceChange(val as AttendanceStatus | "all")
            }
          >
            <SelectTrigger
              aria-label="Filter by attendance status"
              className="h-9 text-xs"
            >
              <SelectValue placeholder="Attendance" />
            </SelectTrigger>
            <SelectContent>
              {QUEUE_ATTENDANCE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={mode ?? "all"}
            onValueChange={(val) =>
              onModeChange(val as ConsultationMode | "all")
            }
          >
            <SelectTrigger
              aria-label="Filter by consultation mode"
              className="h-9 text-xs"
            >
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              {QUEUE_MODE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={status ?? "all"}
            onValueChange={(val) =>
              onStatusChange(
                val as
                  | Extract<
                      AppointmentStatus,
                      "Confirmed" | "Completed" | "Cancelled"
                    >
                  | "all"
              )
            }
          >
            <SelectTrigger
              aria-label="Filter by booking status"
              className="h-9 text-xs"
            >
              <SelectValue placeholder="Booking Status" />
            </SelectTrigger>
            <SelectContent>
              {QUEUE_APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeChips.map((chip) => (
              <Badge
                key={chip.label}
                variant="secondary"
                className="gap-1.5 pr-1.5 text-xs font-normal"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.onClear}
                  aria-label={`Remove ${chip.label}`}
                  className="rounded-full p-0.5 hover:bg-background/80"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </Badge>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Clear All</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
