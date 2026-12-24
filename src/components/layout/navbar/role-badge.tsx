import { Badge } from "@/components/ui/badge";
import { getRoleNavigation } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  patient:
    "border-role-patient-border bg-role-patient-bg text-role-patient-fg",
  operator:
    "border-role-operator-border bg-role-operator-bg text-role-operator-fg",
  admin: "border-role-admin-border bg-role-admin-bg text-role-admin-fg",
};

export interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const { badgeLabel } = getRoleNavigation(role);

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-5 rounded-full border px-2 text-[11px] font-semibold tracking-wide",
        ROLE_BADGE_STYLES[role],
        className
      )}
    >
      {badgeLabel}
    </Badge>
  );
}
