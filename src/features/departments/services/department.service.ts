import { api } from "@/lib/api";
import type {
  DepartmentsResponse,
  MedicalDepartment,
} from "@/features/departments/types/department.types";

const DEPARTMENT_ENDPOINTS = {
  LIST: "/departments",
} as const;

export const departmentService = {
  async getDepartments(signal?: AbortSignal): Promise<MedicalDepartment[]> {
    const response = await api.get<DepartmentsResponse>(
      DEPARTMENT_ENDPOINTS.LIST,
      { signal }
    );

    if (!Array.isArray(response.data)) {
      return [];
    }

    return response.data.filter((department) => department.isActive !== false);
  },
};
