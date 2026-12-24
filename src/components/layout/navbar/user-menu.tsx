"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

import { NavIcon } from "@/components/layout/navbar/nav-icon";
import { RoleBadge } from "@/components/layout/navbar/role-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { getRoleNavigation, isNavRouteActive } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import type { NavAuthUser } from "@/types";
import { getApiErrorMessage, getInitials } from "@/utils";

export interface UserMenuProps {
  user: NavAuthUser | null;
  isLoading?: boolean;
  onLogout?: () => Promise<void> | void;
  className?: string;
}

export function UserMenu({
  user,
  isLoading = false,
  onLogout,
  className,
}: UserMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  if (isLoading) {
    return (
      <div
        aria-label="Loading account menu"
        className={cn(
          "inline-flex h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-2.5",
          className
        )}
      >
        <Skeleton className="size-8 rounded-full" />
        <div className="hidden flex-col gap-1 sm:flex">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-2.5 w-12" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const initials = getInitials(user.fullName);
  const roleNav = getRoleNavigation(user.role);

  const handleLogout = async (event: Event) => {
    event.preventDefault();

    if (isLoggingOut || !onLogout) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await onLogout();
      setOpen(false);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Unable to sign out right now. Please try again."
        )
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        if (isLoggingOut && !nextOpen) {
          return;
        }
        setOpen(nextOpen);
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Open account menu for ${user.fullName}`}
          className={cn(
            "inline-flex h-11 max-w-[240px] items-center gap-2.5 rounded-xl border border-border bg-card pr-2.5 pl-1.5 text-left transition-colors duration-150 outline-none hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/35 data-[state=open]:border-primary/40 data-[state=open]:bg-muted/60",
            className
          )}
        >
          <Avatar size="default">
            {user.profileImage ? (
              <AvatarImage src={user.profileImage} alt={user.fullName} />
            ) : null}
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <span className="hidden min-w-0 flex-1 flex-col sm:flex">
            <span className="truncate text-sm leading-tight font-medium text-foreground">
              {user.fullName}
            </span>
          </span>

          <RoleBadge role={user.role} className="hidden shrink-0 lg:inline-flex" />

          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
              open && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-68 p-2">
        <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-2.5">
          <Avatar size="lg">
            {user.profileImage ? (
              <AvatarImage src={user.profileImage} alt={user.fullName} />
            ) : null}
            <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <RoleBadge role={user.role} />
              {user.role === "operator" && user.verificationStatus ? (
                <StatusBadge
                  status={user.verificationStatus}
                  showIcon={false}
                  className="h-5 px-2 text-[11px]"
                />
              ) : null}
            </div>
          </div>
        </div>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuGroup>
          {roleNav.items.map((item) => {
            const isActive = isNavRouteActive(
              pathname,
              item.href,
              item.matchMode
            );
            return (
              <DropdownMenuItem
                key={item.href}
                asChild
                className={cn(
                  "min-h-9 rounded-lg px-2.5 py-2",
                  isActive && "bg-accent font-medium text-accent-foreground"
                )}
              >
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                >
                  <NavIcon
                    name={item.icon}
                    className={cn(
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut || !onLogout}
          onSelect={handleLogout}
          className="min-h-9 rounded-lg px-2.5 py-2 font-medium"
        >
          {isLoggingOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
