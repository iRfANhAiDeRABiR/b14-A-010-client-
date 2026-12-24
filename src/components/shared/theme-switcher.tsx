"use client";

import * as React from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface ThemeSwitcherProps {
  variant?: "dropdown" | "segmented";
  showTooltip?: boolean;
  className?: string;
}

export function ThemeSwitcher({
  variant = "dropdown",
  showTooltip = true,
  className,
}: ThemeSwitcherProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isHydrated = useIsHydrated();

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Color theme preference"
        className={cn(
          "inline-flex w-full items-center rounded-xl border border-border bg-muted/70 p-1 sm:w-auto",
          className
        )}
      >
        {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
          const isActive = isHydrated && theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={isActive}
              className={cn(
                "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-initial",
                isActive
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon = !isHydrated
    ? Sun
    : resolvedTheme === "dark"
      ? Moon
      : Sun;

  const triggerButton = (
    <DropdownMenuTrigger asChild>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Switch color theme"
        className={cn("relative shrink-0", className)}
      >
        <ActiveIcon
          className={cn(
            "size-4 transition-opacity duration-150",
            !isHydrated && "opacity-0"
          )}
          aria-hidden="true"
        />
        <span className="sr-only">Switch color theme</span>
      </Button>
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {showTooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>{triggerButton}</TooltipTrigger>
          <TooltipContent side="bottom">Switch theme</TooltipContent>
        </Tooltip>
      ) : (
        triggerButton
      )}

      <DropdownMenuContent align="end" className="min-w-40">
        {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
          const isSelected = isHydrated && theme === value;
          return (
            <DropdownMenuItem
              key={value}
              onClick={() => setTheme(value)}
              className="flex items-center justify-between gap-2 py-2"
            >
              <span className="inline-flex items-center gap-2">
                <Icon
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
              {isSelected ? (
                <Check className="size-4 text-primary" aria-hidden="true" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
