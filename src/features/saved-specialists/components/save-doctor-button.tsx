"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Loader2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  buildLoginRedirectUrl,
  getSafeReturnToPath,
} from "@/features/auth/utils/auth.utils";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { useSavedDoctors } from "@/features/saved-specialists/hooks/use-saved-doctors";
import { useToggleSavedDoctor } from "@/features/saved-specialists/hooks/use-toggle-saved-doctor";
import { cn } from "@/lib/utils";

export interface SaveDoctorButtonProps {
  doctor: PublicDoctor;
  variant?: "icon" | "button";
  className?: string;
}

export function SaveDoctorButton({
  doctor,
  variant = "icon",
  className,
}: SaveDoctorButtonProps) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading: isAuthLoading, role } = useAuth();
  const { isDoctorSaved, isLoadingList } = useSavedDoctors();
  const { toggleSavedDoctor, isDoctorPending } = useToggleSavedDoctor();

  const isPatient = isAuthenticated && role === "patient";
  const isRestrictedRole = isAuthenticated && !isPatient;
  const isSaved = isPatient && isDoctorSaved(doctor.id);
  const isPending = isDoctorPending(doctor.id);

  // Preserve safe current route (fallback to doctor profile path when pathname unavailable)
  const safeReturnTo =
    getSafeReturnToPath(pathname) ?? ROUTE_HELPERS.doctorDetails(doctor.id);
  const guestLoginHref = buildLoginRedirectUrl(safeReturnTo);

  // Hide compact overlay heart for non-patient authenticated accounts (doctor/admin)
  if (isRestrictedRole && variant === "icon") {
    return null;
  }

  // Disabled informative state for operator/admin on profile header
  if (isRestrictedRole) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              aria-label="Saved specialists are available for patient accounts"
              className={cn("gap-2", className)}
            >
              <Heart className="size-4" aria-hidden="true" />
              <span>Save Specialist</span>
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          Saved specialists are available for patient accounts.
        </TooltipContent>
      </Tooltip>
    );
  }

  // Avoid flashing an inaccurate saved state while auth or patient wishlist resolves
  if (isAuthLoading || (isPatient && isLoadingList)) {
    if (variant === "button") {
      return (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          aria-label="Loading saved specialist status"
          className={cn("gap-2", className)}
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          <span>Save Specialist</span>
        </Button>
      );
    }

    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground/60 shadow-2xs backdrop-blur-xs",
          className
        )}
      >
        <Heart className="size-4" />
      </span>
    );
  }

  // Guest visitor -> prompt sign in and navigate safely to login with returnTo
  if (!isAuthenticated) {
    const handleGuestClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.stopPropagation();
      toast.info("Sign in to save your favorite specialists.", {
        id: "save-specialist-guest-prompt",
      });
    };

    if (variant === "button") {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              asChild
              className={cn("gap-2", className)}
            >
              <Link
                href={guestLoginHref}
                onClick={handleGuestClick}
                aria-label={`Save ${doctor.fullName} to specialists`}
              >
                <Heart className="size-4" aria-hidden="true" />
                <span>Save Specialist</span>
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Sign in to save your favorite specialists
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={guestLoginHref}
            onClick={handleGuestClick}
            aria-label={`Save ${doctor.fullName} to specialists`}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/95 text-muted-foreground shadow-2xs backdrop-blur-xs transition-all duration-150 outline-none hover:scale-105 hover:border-primary/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
              className
            )}
          >
            <Heart className="size-4" aria-hidden="true" />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="top">Sign in to save specialist</TooltipContent>
      </Tooltip>
    );
  }

  // Authenticated patient -> optimistic wishlist toggle
  const actionLabel = isSaved
    ? `Remove ${doctor.fullName} from saved specialists`
    : `Save ${doctor.fullName} to specialists`;

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggleSavedDoctor(doctor);
  };

  if (variant === "button") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={isSaved ? "secondary" : "outline"}
            size="sm"
            disabled={isPending}
            aria-pressed={isSaved}
            aria-label={actionLabel}
            onClick={handleToggle}
            className={cn(
              "gap-2 transition-colors",
              isSaved &&
                "border-destructive/30 bg-destructive-subtle text-destructive hover:bg-destructive-subtle/80",
              className
            )}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Heart
                className={cn(
                  "size-4 transition-transform duration-150",
                  isSaved && "scale-105 fill-current"
                )}
                aria-hidden="true"
              />
            )}
            <span>{isSaved ? "Saved" : "Save Specialist"}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {isSaved ? "Remove saved specialist" : "Save specialist"}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          disabled={isPending}
          aria-pressed={isSaved}
          aria-label={actionLabel}
          onClick={handleToggle}
          className={cn(
            "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/95 shadow-2xs backdrop-blur-xs transition-all duration-150 outline-none hover:scale-105 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
            isSaved
              ? "border-destructive/30 text-destructive"
              : "text-muted-foreground hover:text-foreground",
            className
          )}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Heart
              className={cn(
                "size-4 transition-transform duration-150",
                isSaved && "scale-105 fill-current"
              )}
              aria-hidden="true"
            />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">
        {isSaved ? "Remove saved specialist" : "Save specialist"}
      </TooltipContent>
    </Tooltip>
  );
}
