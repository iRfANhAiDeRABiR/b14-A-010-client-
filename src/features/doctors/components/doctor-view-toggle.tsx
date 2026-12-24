"use client";

import * as React from "react";
import { LayoutGrid, List } from "lucide-react";

import { DOCTOR_VIEW_STORAGE_KEY } from "@/constants/doctor-filters";
import type { DoctorViewMode } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

const VIEW_CHANGE_EVENT = "caresync:doctor-view-change";

function readStoredViewMode(): DoctorViewMode {
  if (typeof window === "undefined") {
    return "grid";
  }

  try {
    const raw = window.localStorage.getItem(DOCTOR_VIEW_STORAGE_KEY);
    return raw === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}

function subscribeViewMode(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === DOCTOR_VIEW_STORAGE_KEY || event.key === null) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(VIEW_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(VIEW_CHANGE_EVENT, callback);
  };
}

/**
 * Hydration-safe local view preference persisted under `caresync-doctor-view`.
 * Never triggers data refetches when toggling between grid and list views.
 */
export function useDoctorViewMode(): [
  DoctorViewMode,
  (nextMode: DoctorViewMode) => void,
] {
  const mode = React.useSyncExternalStore<DoctorViewMode>(
    subscribeViewMode,
    readStoredViewMode,
    () => "grid"
  );

  const setViewMode = React.useCallback((nextMode: DoctorViewMode) => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(DOCTOR_VIEW_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }

    window.dispatchEvent(new Event(VIEW_CHANGE_EVENT));
  }, []);

  return [mode, setViewMode];
}

export interface DoctorViewToggleProps {
  value: DoctorViewMode;
  onChange: (mode: DoctorViewMode) => void;
  className?: string;
}

export function DoctorViewToggle({
  value,
  onChange,
  className,
}: DoctorViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="Doctor results layout"
      className={cn(
        "inline-flex items-center rounded-lg border border-input bg-card p-0.5 shadow-2xs dark:bg-surface-elevated/60",
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange("grid")}
        aria-label="Grid view"
        aria-pressed={value === "grid"}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
          value === "grid"
            ? "bg-primary text-primary-foreground shadow-2xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <LayoutGrid className="size-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onChange("list")}
        aria-label="List view"
        aria-pressed={value === "list"}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
          value === "list"
            ? "bg-primary text-primary-foreground shadow-2xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <List className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
