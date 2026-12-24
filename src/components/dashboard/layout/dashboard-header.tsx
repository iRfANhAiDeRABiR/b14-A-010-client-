"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Headphones,
  LayoutDashboard,
  Loader2,
  LogOut,
  UserRound,
} from "lucide-react";

import { DashboardBreadcrumbs } from "@/components/dashboard/layout/dashboard-breadcrumbs";
import { DashboardMobileNav } from "@/components/dashboard/layout/dashboard-mobile-nav";
import { RoleBadge } from "@/components/layout/navbar/role-badge";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { PRIVATE_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { getInitials } from "@/utils";

export interface DashboardUserMenuProps {
  user: AuthUser;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export function DashboardUserMenu({
  user,
  onLogout,
  isLoggingOut,
}: DashboardUserMenuProps) {
  const workspace = getDashboardWorkspace(user.role);
  const initials = getInitials(user.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`Account menu for ${user.name}`}
          className="h-10 gap-2 rounded-full border border-border/80 bg-background/60 px-2 pr-2.5 hover:bg-muted/70"
        >
          <Avatar className="size-7 border border-border">
            {user.profileImage ? (
              <AvatarImage src={user.profileImage} alt={user.name} />
            ) : null}
            <AvatarFallback className="bg-accent text-[11px] font-semibold text-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[130px] truncate text-sm font-medium text-foreground sm:inline">
            {user.name}
          </span>
          <ChevronDown
            className="hidden size-3.5 text-muted-foreground sm:inline"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3 py-1">
            <Avatar className="size-10 border border-border">
              {user.profileImage ? (
                <AvatarImage src={user.profileImage} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <RoleBadge role={user.role} />
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={workspace.homeHref} className="cursor-pointer">
              <LayoutDashboard className="size-4" aria-hidden="true" />
              <span>{workspace.workspaceTitle}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href={PRIVATE_ROUTES.PROFILE} className="cursor-pointer">
              <UserRound className="size-4" aria-hidden="true" />
              <span>My Profile</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href={PUBLIC_ROUTES.HOME} className="cursor-pointer">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Website</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href={PUBLIC_ROUTES.CONTACT} className="cursor-pointer">
              <Headphones className="size-4" aria-hidden="true" />
              <span>Contact Support</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onSelect={(event) => {
            event.preventDefault();
            onLogout();
          }}
          className="cursor-pointer"
        >
          {isLoggingOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          <span>{isLoggingOut ? "Signing out…" : "Log out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface DashboardHeaderProps {
  user: AuthUser;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export function DashboardHeader({
  user,
  onLogout,
  isLoggingOut,
}: DashboardHeaderProps) {
  const workspace = getDashboardWorkspace(user.role);

  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-card/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 print:hidden">
      {/* Left: Mobile Trigger + Compact Mobile Logo OR Desktop Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-3">
        <DashboardMobileNav
          user={user}
          onLogout={onLogout}
          isLoggingOut={isLoggingOut}
        />

        <div className="lg:hidden">
          <BrandLogo href={workspace.homeHref} variant="icon-only" size="sm" />
        </div>

        <DashboardBreadcrumbs role={user.role} />
      </div>

      {/* Right: Back to Website (desktop) + Theme Toggle + Account Menu */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="hidden text-xs font-medium text-muted-foreground hover:text-foreground md:inline-flex"
        >
          <Link href={PUBLIC_ROUTES.HOME}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Website</span>
          </Link>
        </Button>

        <ThemeToggle />

        <DashboardUserMenu
          user={user}
          onLogout={onLogout}
          isLoggingOut={isLoggingOut}
        />
      </div>
    </header>
  );
}
