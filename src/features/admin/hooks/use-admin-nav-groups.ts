"use client";

import * as React from "react";

import { ADMIN_ROUTES } from "@/constants/routes";
import { useAdminPendingDoctorCount } from "@/features/admin/hooks/use-admin-doctors";
import { useAdminTicketSummary } from "@/features/admin/hooks/use-admin-tickets";
import type { DashboardNavGroup } from "@/types/dashboard";
import type { UserRole } from "@/types";

/**
 * Enhances the admin sidebar navigation groups with live badge counts for:
 * - Doctor Verification: pending doctor applications
 * - Support Tickets: unresolved support tickets (Open + In Progress)
 * Non-admin roles receive the static workspace groups without firing admin queries.
 */
export function useAdminNavGroups(
  role: UserRole | null | undefined,
  baseGroups: readonly DashboardNavGroup[]
): DashboardNavGroup[] {
  const isAdmin = role === "admin";
  const pendingDoctorQuery = useAdminPendingDoctorCount(isAdmin);
  const ticketSummaryQuery = useAdminTicketSummary(isAdmin);

  const pendingDoctors = isAdmin ? (pendingDoctorQuery.data ?? 0) : 0;
  const unresolvedTickets = isAdmin ? ticketSummaryQuery.unresolvedCount : 0;

  return React.useMemo(() => {
    if (!isAdmin || (pendingDoctors <= 0 && unresolvedTickets <= 0)) {
      return [...baseGroups];
    }

    return baseGroups.map((group) => ({
      ...group,
      items: group.items.map((item) => {
        if (item.href === ADMIN_ROUTES.DOCTORS && pendingDoctors > 0) {
          return { ...item, badgeCount: pendingDoctors };
        }
        if (item.href === ADMIN_ROUTES.TICKETS && unresolvedTickets > 0) {
          return { ...item, badgeCount: unresolvedTickets };
        }
        return item;
      }),
    }));
  }, [isAdmin, pendingDoctors, unresolvedTickets, baseGroups]);
}
