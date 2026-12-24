import { api } from "@/lib/api";
import type {
  AdminUserDetailResponse,
  AdminUserDetails,
  AdminUserFilters,
  AdminUsersResponse,
  ChangeUserRolePayload,
  UpdateAccountStatusPayload,
} from "@/features/admin/types/admin.types";

const ADMIN_USER_ENDPOINTS = {
  ROOT: "/admin/users",
  DETAIL: (userId: string) => `/admin/users/${encodeURIComponent(userId)}`,
  ROLE: (userId: string) => `/admin/users/${encodeURIComponent(userId)}/role`,
  STATUS: (userId: string) =>
    `/admin/users/${encodeURIComponent(userId)}/status`,
} as const;

export const adminUsersService = {
  async getUsers(
    filters: AdminUserFilters,
    signal?: AbortSignal
  ): Promise<AdminUsersResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
    };

    if (filters.search?.trim()) {
      params.search = filters.search.trim();
    }
    if (filters.role) {
      params.role = filters.role;
    }
    if (filters.status) {
      params.status = filters.status;
    }

    return api.get<AdminUsersResponse>(ADMIN_USER_ENDPOINTS.ROOT, {
      params,
      signal,
    });
  },

  async getUserDetails(
    userId: string,
    signal?: AbortSignal
  ): Promise<AdminUserDetails> {
    const response = await api.get<AdminUserDetailResponse>(
      ADMIN_USER_ENDPOINTS.DETAIL(userId),
      { signal }
    );
    return response.data;
  },

  async changeUserRole(
    userId: string,
    payload: ChangeUserRolePayload,
    signal?: AbortSignal
  ): Promise<AdminUserDetails> {
    const cleanPayload: ChangeUserRolePayload = {
      role: payload.role,
    };
    const response = await api.patch<
      AdminUserDetailResponse,
      ChangeUserRolePayload
    >(ADMIN_USER_ENDPOINTS.ROLE(userId), cleanPayload, { signal });
    return response.data;
  },

  async updateAccountStatus(
    userId: string,
    payload: UpdateAccountStatusPayload,
    signal?: AbortSignal
  ): Promise<AdminUserDetails> {
    const cleanPayload: UpdateAccountStatusPayload = {
      status: payload.status,
      ...(payload.reason?.trim() ? { reason: payload.reason.trim() } : {}),
    };
    const response = await api.patch<
      AdminUserDetailResponse,
      UpdateAccountStatusPayload
    >(ADMIN_USER_ENDPOINTS.STATUS(userId), cleanPayload, { signal });
    return response.data;
  },
};
