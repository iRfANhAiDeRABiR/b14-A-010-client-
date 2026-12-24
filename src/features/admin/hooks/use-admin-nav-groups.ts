"use client";

import * as React from "react";

import { ADMIN_ROUTES } from "@/constants/routes";
import { useAdminPendingDoctorCount } from "@/features/admin/hooks/use-admin-doctors";
import type { DashboardNavGroup } from "@/types/dashboard";
import type { UserRole } from "@/types";

/**
 * Enhances the admin sidebar navigation groups with a live pending doctor
 * application count badge from the backend (or dev preview fixtures).
 * Non-admin roles receive the static workspace groups untouched.
 */
export function useAdminNavGroups(
  role: UserRole | null | undefined,
  baseGroups: readonly DashboardNavGroup[]
): DashboardNavGroup[] {
  const isAdmin = role === "admin";
  const pendingCountQuery = useAdminPendingDoctorCount(isAdmin);
  const pendingCount = isAdmin ? (pendingCountQuery.data ?? 0) : 0;

  return React.useMemo(() => {
    if (!isAdmin || pendingCount <= 0) {
      return [...baseGroups];
    }

    return baseGroups.map((group) => ({
      ...group,
      items: group.items.map((item) =>
        item.href === ADMIN_ROUTES.DOCTORS
          ? { ...item, badgeCount: pendingCount }
          : item
      ),
    }));
  }, [isAdmin, pendingCount, baseGroups]);
}
