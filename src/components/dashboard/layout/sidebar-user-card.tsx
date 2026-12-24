"use client";

import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/layout/navbar/role-badge";
import { PRIVATE_ROUTES } from "@/constants/routes";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

export interface SidebarUserCardProps {
  user: AuthUser;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarUserCard({
  user,
  collapsed = false,
  onNavigate,
}: SidebarUserCardProps) {
  const initials = getInitials(user.name);

  if (collapsed) {
    return (
      <Link
        href={PRIVATE_ROUTES.PROFILE}
        onClick={onNavigate}
        aria-label={`Open profile for ${user.name}`}
        className="mx-auto flex size-10 items-center justify-center rounded-full outline-none ring-ring/40 transition-transform hover:scale-105 focus-visible:ring-2"
      >
        <Avatar className="size-9 border border-border">
          {user.profileImage ? (
            <AvatarImage src={user.profileImage} alt={user.name} />
          ) : null}
          <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
      </Link>
    );
  }

  return (
    <Link
      href={PRIVATE_ROUTES.PROFILE}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border/80 bg-muted/35 p-2.5 transition-colors outline-none hover:border-primary/30 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <Avatar className="size-9 shrink-0 border border-border">
        {user.profileImage ? (
          <AvatarImage src={user.profileImage} alt={user.name} />
        ) : null}
        <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </p>
        <div className="flex items-center gap-1.5">
          <RoleBadge role={user.role} />
        </div>
      </div>
    </Link>
  );
}
