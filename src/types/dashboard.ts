import type { LucideIcon } from "lucide-react";

import type { UserRole } from "@/types";

export type DashboardNavMatch = "exact" | "prefix";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  match?: DashboardNavMatch;
  group: string;
  /** False for future-step routes so navigation never produces dead 404 clicks. */
  available: boolean;
  /** Optional real count badge (never fabricated). */
  badgeCount?: number;
}

export interface DashboardNavGroup {
  label: string;
  items: readonly DashboardNavItem[];
}

export interface DashboardWorkspaceMeta {
  role: UserRole;
  workspaceTitle: string;
  roleLabel: string;
  homeHref: string;
  groups: readonly DashboardNavGroup[];
}

export interface DashboardBreadcrumbItem {
  label: string;
  href?: string;
}

export type OperatorVerificationDisplayStatus =
  | "Not Submitted"
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Verified"
  | "Suspended";
