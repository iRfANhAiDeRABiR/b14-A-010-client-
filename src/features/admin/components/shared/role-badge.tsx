import { Shield, Stethoscope, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const ROLE_CONFIG: Record<
  UserRole,
  { label: string; badgeClass: string; Icon: typeof User }
> = {
  patient: {
    label: "Patient",
    badgeClass:
      "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-200",
    Icon: User,
  },
  operator: {
    label: "Doctor / Operator",
    badgeClass:
      "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/50 dark:text-teal-200",
    Icon: Stethoscope,
  },
  admin: {
    label: "Admin",
    badgeClass:
      "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-200",
    Icon: Shield,
  },
};

export interface RoleBadgeProps {
  role: UserRole;
  compact?: boolean;
  className?: string;
}

export function RoleBadge({ role, compact = false, className }: RoleBadgeProps) {
  const cfg = ROLE_CONFIG[role] ?? ROLE_CONFIG.patient;
  const Icon = cfg.Icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cfg.badgeClass,
        className
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{compact && role === "operator" ? "Doctor" : cfg.label}</span>
    </Badge>
  );
}
