"use client";

import { useQuery } from "@tanstack/react-query";

import { DEMO_DEPARTMENTS } from "@/features/departments/fixtures/demo-departments";
import { departmentService } from "@/features/departments/services/department.service";
import type { MedicalDepartment } from "@/features/departments/types/department.types";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export const DEPARTMENT_QUERY_KEYS = {
  all: ["departments"] as const,
};

export interface UseDepartmentsOptions {
  enabled?: boolean;
}

export function useDepartments(options: UseDepartmentsOptions = {}) {
  const { enabled = true } = options;
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const query = useQuery<MedicalDepartment[]>({
    queryKey: DEPARTMENT_QUERY_KEYS.all,
    queryFn: ({ signal }) => {
      if (isDemoPreview) {
        return Promise.resolve([...DEMO_DEPARTMENTS]);
      }

      return departmentService.getDepartments(signal);
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    departments: query.data ?? [],
    isDemoPreview,
  };
}
