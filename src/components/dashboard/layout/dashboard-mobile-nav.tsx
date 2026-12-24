"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, LogOut, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { SidebarNavigation } from "@/components/dashboard/layout/sidebar-navigation";
import { SidebarUserCard } from "@/components/dashboard/layout/sidebar-user-card";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAdminNavGroups } from "@/features/admin/hooks/use-admin-nav-groups";
import type { AuthUser } from "@/features/auth/types/auth.types";

export interface DashboardMobileNavProps {
  user: AuthUser;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export function DashboardMobileNav({
  user,
  onLogout,
  isLoggingOut,
}: DashboardMobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [prevPath, setPrevPath] = React.useState(pathname);

  // Close drawer automatically on route navigation
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (open) {
      setOpen(false);
    }
  }

  // Close mobile drawer automatically when resizing to desktop breakpoint (>=1024px)
  React.useEffect(() => {
    if (!open || typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [open]);

  const workspace = getDashboardWorkspace(user.role);
  const navGroups = useAdminNavGroups(user.role, workspace.groups);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Open dashboard menu"
          className="lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="flex w-[88vw] max-w-[340px] flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <SheetTitle className="flex items-center">
            <BrandLogo href={workspace.homeHref} size="sm" />
          </SheetTitle>
          <SheetDescription className="text-left text-xs font-medium text-primary">
            {workspace.workspaceTitle}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mb-4">
            <SidebarUserCard
              user={user}
              onNavigate={() => setOpen(false)}
            />
          </div>

          <SidebarNavigation
            groups={navGroups}
            onNavigate={() => setOpen(false)}
          />
        </div>

        <div className="space-y-2 border-t border-border bg-card px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <Link
            href={PUBLIC_ROUTES.HOME}
            onClick={() => setOpen(false)}
            className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Website</span>
          </Link>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive-subtle disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            <span>{isLoggingOut ? "Signing out…" : "Log out"}</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
