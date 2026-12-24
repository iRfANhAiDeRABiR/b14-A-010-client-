import {
  Activity,
  Baby,
  Bone,
  Brain,
  Eye,
  HeartPulse,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import type {
  DepartmentAccentKey,
  DepartmentIconKey,
} from "@/features/departments/types/department.types";
import { cn } from "@/lib/utils";

const ICON_COMPONENTS: Record<DepartmentIconKey, LucideIcon> = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  baby: Baby,
  sparkles: Sparkles,
  bone: Bone,
  stethoscope: Stethoscope,
  activity: Activity,
  eye: Eye,
  "shield-plus": ShieldPlus,
};

const ACCENT_STYLES: Record<DepartmentAccentKey, string> = {
  rose: "bg-dept-rose-bg text-dept-rose-fg",
  violet: "bg-dept-violet-bg text-dept-violet-fg",
  sky: "bg-dept-sky-bg text-dept-sky-fg",
  amber: "bg-dept-amber-bg text-dept-amber-fg",
  indigo: "bg-dept-indigo-bg text-dept-indigo-fg",
  teal: "bg-dept-teal-bg text-dept-teal-fg",
};

export interface DepartmentIconProps {
  iconKey: DepartmentIconKey;
  accentKey: DepartmentAccentKey;
  size?: "default" | "sm";
  className?: string;
}

export function DepartmentIcon({
  iconKey,
  accentKey,
  size = "default",
  className,
}: DepartmentIconProps) {
  const Icon = ICON_COMPONENTS[iconKey] ?? Stethoscope;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center transition-transform duration-200",
        size === "sm"
          ? "size-6 rounded-md"
          : "size-12 rounded-xl group-hover/dept-card:scale-105",
        ACCENT_STYLES[accentKey] ?? ACCENT_STYLES.teal,
        className
      )}
    >
      <Icon className={size === "sm" ? "size-3.5" : "size-6"} />
    </span>
  );
}
