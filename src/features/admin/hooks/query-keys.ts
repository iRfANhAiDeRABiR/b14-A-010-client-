import type {
  AdminAnalyticsFilters,
  AdminAppointmentFilters,
  AdminSupportTicketFilters,
  AdminTransactionFilters,
} from "@/features/admin/types/admin-operations.types";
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

  // Step 18 Analytics, Appointments, Transactions & Support Tickets
  analyticsRoot: (adminId: string) => ["admin", adminId, "analytics"] as const,
  analytics: (adminId: string, filters: AdminAnalyticsFilters) =>
    ["admin", adminId, "analytics", filters] as const,

  appointmentsRoot: (adminId: string) =>
    ["admin", adminId, "appointments"] as const,
  appointments: (adminId: string, filters: AdminAppointmentFilters) =>
    ["admin", adminId, "appointments", filters] as const,
  appointmentDetail: (adminId: string, appointmentId: string) =>
    ["admin", adminId, "appointment", appointmentId] as const,

  transactionsRoot: (adminId: string) =>
    ["admin", adminId, "transactions"] as const,
  transactions: (adminId: string, filters: AdminTransactionFilters) =>
    ["admin", adminId, "transactions", filters] as const,
  transactionDetail: (adminId: string, transactionId: string) =>
    ["admin", adminId, "transaction", transactionId] as const,

  ticketsRoot: (adminId: string) => ["admin", adminId, "tickets"] as const,
  tickets: (adminId: string, filters: AdminSupportTicketFilters) =>
    ["admin", adminId, "tickets", filters] as const,
  ticketDetail: (adminId: string, ticketId: string) =>
    ["admin", adminId, "ticket", ticketId] as const,
  ticketSummary: (adminId: string) =>
    ["admin", adminId, "ticket-summary"] as const,
};
