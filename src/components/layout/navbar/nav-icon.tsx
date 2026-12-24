import {
  BarChart3,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  ClipboardList,
  CreditCard,
  Heart,
  Home,
  LayoutDashboard,
  ListChecks,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { NavIconName } from "@/types";

const NAV_ICON_MAP: Record<NavIconName, LucideIcon> = {
  home: Home,
  stethoscope: Stethoscope,
  building: Building2,
  listChecks: ListChecks,
  sparkles: Sparkles,
  layoutDashboard: LayoutDashboard,
  calendarCheck: CalendarCheck2,
  heart: Heart,
  creditCard: CreditCard,
  settings: Settings,
  calendarClock: CalendarClock,
  clipboardList: ClipboardList,
  barChart: BarChart3,
  users: Users,
  shieldCheck: ShieldCheck,
  calendarRange: CalendarRange,
  receipt: Receipt,
};

export interface NavIconProps {
  name: NavIconName;
  className?: string;
}

export function NavIcon({ name, className }: NavIconProps) {
  const Icon = NAV_ICON_MAP[name];
  return <Icon className={cn("size-4 shrink-0", className)} aria-hidden="true" />;
}
