"use client";

import Link from "next/link";
import { ArrowLeft, Loader2, LogOut } from "lucide-react";

import { SidebarCollapseButton } from "@/components/dashboard/layout/sidebar-collapse-button";
import { SidebarNavigation } from "@/components/dashboard/layout/sidebar-navigation";
import { SidebarUserCard } from "@/components/dashboard/layout/sidebar-user-card";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAdminNavGroups } from "@/features/admin/hooks/use-admin-nav-groups";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { cn } from "@/lib/utils";

export interface DashboardSidebarProps {
  user: AuthUser;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export function DashboardSidebar({
  user,
  collapsed,
  onToggleCollapse,
  onLogout,
  isLoggingOut,
}: DashboardSidebarProps) {
  const workspace = getDashboardWorkspace(user.role);
  const navGroups = useAdminNavGroups(user.role, workspace.groups);

  return (
    <aside
      aria-label={`${workspace.workspaceTitle} sidebar`}
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-out lg:flex print:hidden",
        collapsed ? "w-[78px]" : "w-[264px]"
      )}
    >
      {/* Top Brand + Collapse Control */}
      <div
        className={cn(
          "flex h-[72px] shrink-0 items-center border-b border-border/80 px-4",
          collapsed ? "justify-center" : "justify-between gap-2"
        )}
      >
        <BrandLogo
          href={workspace.homeHref}
          variant={collapsed ? "icon-only" : "default"}
          size="sm"
        />
        {!collapsed ? (
          <SidebarCollapseButton
            collapsed={collapsed}
            onToggle={onToggleCollapse}
          />
        ) : null}
      </div>

      {/* Workspace Label */}
      {!collapsed ? (
        <div className="shrink-0 px-4 pt-4 pb-2">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            {workspace.workspaceTitle}
          </p>
        </div>
      ) : (
        <div className="flex shrink-0 justify-center pt-3">
          <SidebarCollapseButton
            collapsed={collapsed}
            onToggle={onToggleCollapse}
          />
        </div>
      )}

      {/* Middle Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <SidebarNavigation groups={navGroups} collapsed={collapsed} />
      </div>

      {/* Bottom Pinned Actions */}
      <div className="shrink-0 space-y-2 border-t border-border/80 p-3">
        <SidebarUserCard user={user} collapsed={collapsed} />

        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5 pt-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={PUBLIC_ROUTES.HOME}
                  aria-label="Back to Website"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Back to Website</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={onLogout}
                  aria-label="Log out"
                  className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-subtle focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogOut className="size-4" aria-hidden="true" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Log out</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div className="space-y-1 pt-1">
            <Link
              href={PUBLIC_ROUTES.HOME}
              className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Website</span>
            </Link>

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={onLogout}
              className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive-subtle disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-3.5" aria-hidden="true" />
              )}
              <span>{isLoggingOut ? "Signing out…" : "Log out"}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
