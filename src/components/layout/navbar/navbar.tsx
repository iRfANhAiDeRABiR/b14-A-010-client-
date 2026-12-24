"use client";

import * as React from "react";

import { AuthActions } from "@/components/layout/navbar/auth-actions";
import { DesktopNavigation } from "@/components/layout/navbar/desktop-navigation";
import { MobileNavigation } from "@/components/layout/navbar/mobile-navigation";
import { UserMenu } from "@/components/layout/navbar/user-menu";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Container } from "@/components/shared/container";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { toNavAuthUser } from "@/features/auth/utils/auth.utils";
import { cn } from "@/lib/utils";
import type { NavAuthState } from "@/types";

const SCROLL_ELEVATION_THRESHOLD = 16;

export interface NavbarProps {
  auth?: NavAuthState;
  className?: string;
}

export function Navbar({ auth: authOverride, className }: NavbarProps) {
  const liveAuth = useAuth();
  const [isScrolled, setIsScrolled] = React.useState(false);

  const auth = React.useMemo<NavAuthState>(() => {
    if (authOverride) {
      return authOverride;
    }

    return {
      user: toNavAuthUser(liveAuth.user),
      isLoading: liveAuth.isLoading,
      onLogout: liveAuth.logout,
    };
  }, [authOverride, liveAuth.user, liveAuth.isLoading, liveAuth.logout]);

  React.useEffect(() => {
    const updateScrollState = () => {
      const nextScrolled = window.scrollY >= SCROLL_ELEVATION_THRESHOLD;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, []);

  const showUserMenu = Boolean(auth.isLoading || auth.user);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-16 w-full border-b transition-[background-color,border-color,box-shadow] duration-200 md:h-[72px] xl:h-20",
        isScrolled
          ? "border-border bg-card/95 shadow-sm supports-backdrop-filter:bg-card/88 supports-backdrop-filter:backdrop-blur-md"
          : "border-border/60 bg-card",
        className
      )}
    >
      <Container className="flex h-full items-center justify-between gap-3 sm:gap-4">
        <BrandLogo href={PUBLIC_ROUTES.HOME} size="md" />

        <DesktopNavigation />

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <ThemeToggle className="size-10 md:size-11" />

          <div className="hidden md:flex md:items-center">
            {showUserMenu ? (
              <UserMenu
                user={auth.user}
                isLoading={auth.isLoading}
                onLogout={auth.onLogout}
              />
            ) : (
              <AuthActions layout="inline" />
            )}
          </div>

          <MobileNavigation auth={auth} />
        </div>
      </Container>
    </header>
  );
}
