import type {
  AdminDepartmentFilters,
  AdminDoctorFilters,
  AdminUserFilters,
} from "@/features/admin/types/admin.types";

export const ADMIN_QUERY_KEYS = {
  root: ["admin"] as const,
  usersRoot: (adminId: string) => ["admin", adminId, "users"] as const,
  usersList: (adminId: string, filters: AdminUserFilters) =>
    ["admin", adminId, "users", "list", filters] as const,
  userDetail: (adminId: string, userId: string) =>
    ["admin", adminId, "users", "detail", userId] as const,
  doctorsRoot: (adminId: string) => ["admin", adminId, "doctors"] as const,
  doctorsList: (adminId: string, filters: AdminDoctorFilters) =>
    ["admin", adminId, "doctors", "list", filters] as const,
  doctorDetail: (adminId: string, doctorId: string) =>
    ["admin", adminId, "doctors", "detail", doctorId] as const,
  pendingDoctorCount: (adminId: string) =>
    ["admin", adminId, "doctors", "pending-count"] as const,
  departmentsRoot: (adminId: string) =>
    ["admin", adminId, "departments"] as const,
  departmentsList: (adminId: string, filters: AdminDepartmentFilters) =>
    ["admin", adminId, "departments", "list", filters] as const,
};
