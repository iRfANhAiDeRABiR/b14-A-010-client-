"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LifeBuoy, Loader2, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";

import { AuthActions } from "@/components/layout/navbar/auth-actions";
import { NavIcon } from "@/components/layout/navbar/nav-icon";
import { RoleBadge } from "@/components/layout/navbar/role-badge";
import { BrandLogo } from "@/components/shared/brand-logo";
import { StatusBadge } from "@/components/shared/status-badge";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getRoleNavigation,
  isNavRouteActive,
  MAIN_NAV_ITEMS,
} from "@/constants/navigation";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { NavAuthState } from "@/types";
import { getApiErrorMessage, getInitials } from "@/utils";

export interface MobileNavigationProps {
  auth: NavAuthState;
}

export function MobileNavigation({ auth }: MobileNavigationProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const { user, isLoading = false, onLogout } = auth;
  const roleNav = user ? getRoleNavigation(user.role) : null;

  const closeDrawer = () => {
    if (!isLoggingOut) {
      setOpen(false);
    }
  };

  const handleLogout = async () => {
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
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (isLoggingOut && !nextOpen) {
          return;
        }
        setOpen(nextOpen);
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Open navigation menu"
          aria-expanded={open}
          className="size-11 shrink-0 xl:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex h-dvh w-[88vw] max-w-[380px] flex-col gap-0 border-l border-border bg-card p-0 text-card-foreground sm:max-w-[380px]"
      >
        <SheetTitle className="sr-only">CareSync navigation menu</SheetTitle>
        <SheetDescription className="sr-only">
          Navigate CareSync pages, account links, and display theme preferences.
        </SheetDescription>

        {/* Top Bar */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <BrandLogo
            size="sm"
            href={PUBLIC_ROUTES.HOME}
            onClick={closeDrawer}
          />

          <SheetClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={isLoggingOut}
              aria-label="Close navigation menu"
              className="size-11 shrink-0"
            >
              <X className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <nav aria-label="Mobile navigation">
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Explore CareSync
            </p>
            <ul className="space-y-1">
              {MAIN_NAV_ITEMS.map((item) => {
                const isActive = isNavRouteActive(
                  pathname,
                  item.href,
                  item.matchMode
                );
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeDrawer}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
                        isActive
                          ? "border border-primary/20 bg-accent text-accent-foreground"
                          : item.highlight
                            ? "text-foreground hover:bg-accent/70 hover:text-accent-foreground"
                            : "text-foreground/85 hover:bg-muted/80 hover:text-foreground"
                      )}
                    >
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          "size-4",
                          isActive || item.highlight
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Separator className="my-5" />

          {/* Account / Authentication Section */}
          <div>
            {isLoading ? (
              <div className="space-y-3 px-1">
                <div className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ) : user && roleNav ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
                  <Avatar size="lg">
                    {user.profileImage ? (
                      <AvatarImage src={user.profileImage} alt={user.fullName} />
                    ) : null}
                    <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">
                      {getInitials(user.fullName)}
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

                <nav aria-label="Account navigation">
                  <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Account
                  </p>
                  <ul className="space-y-1">
                    {roleNav.items.map((item) => {
                      const isActive = isNavRouteActive(
                        pathname,
                        item.href,
                        item.matchMode
                      );
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={closeDrawer}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                              "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
                              isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-foreground/85 hover:bg-muted/80 hover:text-foreground"
                            )}
                          >
                            <NavIcon
                              name={item.icon}
                              className={cn(
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground"
                              )}
                            />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoggingOut || !onLogout}
                  onClick={handleLogout}
                  className="h-11 w-full justify-center border-destructive-border text-destructive hover:bg-destructive-subtle hover:text-destructive"
                >
                  {isLoggingOut ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <LogOut className="size-4" aria-hidden="true" />
                  )}
                  <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="px-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Get Started
                </p>
                <AuthActions layout="stacked" onNavigate={closeDrawer} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Utility Section */}
        <div className="shrink-0 space-y-3 border-t border-border bg-muted/35 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Appearance
            </p>
            <ThemeSwitcher variant="segmented" />
          </div>

          <Link
            href={PUBLIC_ROUTES.CONTACT}
            onClick={closeDrawer}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
          >
            <LifeBuoy className="size-4 text-primary" aria-hidden="true" />
            <span>Need assistance? Contact CareSync Support</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
