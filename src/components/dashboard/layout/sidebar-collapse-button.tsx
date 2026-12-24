"use client";

import * as React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DASHBOARD_SIDEBAR_STORAGE_KEY } from "@/constants/dashboard-navigation";

const SIDEBAR_EVENT = "caresync:dashboard-sidebar-change";

function readSidebarCollapsed(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return (
      window.localStorage.getItem(DASHBOARD_SIDEBAR_STORAGE_KEY) === "collapsed"
    );
  } catch {
    return false;
  }
}

function subscribeSidebarState(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === DASHBOARD_SIDEBAR_STORAGE_KEY || event.key === null) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SIDEBAR_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

/**
 * Hydration-safe desktop sidebar preference persisted under `caresync-dashboard-sidebar`.
 * Stores ONLY UI layout state ("expanded" | "collapsed") — never auth or role info.
 */
export function useSidebarCollapsed(): [boolean, () => void] {
  const collapsed = React.useSyncExternalStore<boolean>(
    subscribeSidebarState,
    readSidebarCollapsed,
    () => false
  );

  const toggle = React.useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    const next = !readSidebarCollapsed();
    try {
      window.localStorage.setItem(
        DASHBOARD_SIDEBAR_STORAGE_KEY,
        next ? "collapsed" : "expanded"
      );
    } catch {
      // Ignore storage failures cleanly
    }

    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  }, []);

  return [collapsed, toggle];
}

export interface SidebarCollapseButtonProps {
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
}

export function SidebarCollapseButton({
  collapsed,
  onToggle,
  className,
}: SidebarCollapseButtonProps) {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggle}
          aria-label={label}
          aria-expanded={!collapsed}
          className={className}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-4" aria-hidden="true" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
