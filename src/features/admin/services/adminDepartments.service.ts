import { api } from "@/lib/api";
import type {
  AdminDepartment,
  AdminDepartmentFilters,
  AdminDepartmentMutationResponse,
  AdminDepartmentsResponse,
  CreateDepartmentPayload,
  UpdateDepartmentPayload,
} from "@/features/admin/types/admin.types";

const ADMIN_DEPARTMENT_ENDPOINTS = {
  ROOT: "/admin/departments",
  DETAIL: (departmentId: string) =>
    `/admin/departments/${encodeURIComponent(departmentId)}`,
} as const;

export const adminDepartmentsService = {
  async getDepartments(
    filters: AdminDepartmentFilters,
    signal?: AbortSignal
  ): Promise<AdminDepartmentsResponse> {
    const params: Record<string, string | boolean> = {
      sort: filters.sort,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.status === "active") {
      params.isActive = true;
    } else if (filters.status === "inactive") {
      params.isActive = false;
    }

    return api.get<AdminDepartmentsResponse>(ADMIN_DEPARTMENT_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async createDepartment(
    payload: CreateDepartmentPayload,
    signal?: AbortSignal
  ): Promise<AdminDepartment> {
    const cleanPayload: CreateDepartmentPayload = {
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description.trim(),
      icon: payload.icon.trim(),
      isActive: payload.isActive,
    };

    const response = await api.post<
      AdminDepartmentMutationResponse,
      CreateDepartmentPayload
    >(ADMIN_DEPARTMENT_ENDPOINTS.ROOT, cleanPayload, { signal });
    return response.data;
  },

  async updateDepartment(
    departmentId: string,
    payload: UpdateDepartmentPayload,
    signal?: AbortSignal
  ): Promise<AdminDepartment> {
    const cleanPayload: UpdateDepartmentPayload = {
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.slug !== undefined
        ? { slug: payload.slug.trim().toLowerCase() }
        : {}),
      ...(payload.description !== undefined
        ? { description: payload.description.trim() }
        : {}),
      ...(payload.icon !== undefined ? { icon: payload.icon.trim() } : {}),
      ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
    };

    const response = await api.patch<
      AdminDepartmentMutationResponse,
      UpdateDepartmentPayload
    >(ADMIN_DEPARTMENT_ENDPOINTS.DETAIL(departmentId), cleanPayload, { signal });
    return response.data;
  },

  async deleteDepartment(
    departmentId: string,
    signal?: AbortSignal
  ): Promise<void> {
    await api.delete(ADMIN_DEPARTMENT_ENDPOINTS.DETAIL(departmentId), {
      signal,
    });
  },
};
