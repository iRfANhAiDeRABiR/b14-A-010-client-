import type { MedicalDepartment } from "@/features/departments/types/department.types";
import type {
  OperatorQualificationEntry,
  UploadedVerificationDocument,
} from "@/features/operator/types/operator.types";
import type {
  AccountStatus,
  ApiResponse,
  ConsultationMode,
  PaginatedResponse,
  UserRole,
} from "@/types";

export type AdminUserSortOption = "newest" | "oldest" | "name_asc" | "name_desc";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt?: string | null;
  isDemoPreview?: boolean;
}

export interface AdminUserProfessionalSummary {
  doctorApplicationId?: string | null;
  professionalTitle?: string | null;
  departmentName?: string | null;
  clinicName?: string | null;
  applicationStatus?: DoctorApplicationStatus;
  isVerified?: boolean;
}

/**
 * Detailed administrative inspection record.
 * Strictly omits password hashes, auth tokens, payment credentials,
 * patient symptom logs, and private consultation notes.
 */
export interface AdminUserDetails extends AdminUser {
  phone?: string | null;
  suspensionReason?: string | null;
  professionalProfile?: AdminUserProfessionalSummary | null;
}

export interface AdminUserSummary {
  totalUsers: number;
  patientCount: number;
  operatorCount: number;
  adminCount: number;
  suspendedCount: number;
}

export interface AdminUserFilters {
  search?: string;
  role?: UserRole;
  status?: AccountStatus;
  sort: AdminUserSortOption;
  page: number;
  limit: number;
}

export interface ChangeUserRolePayload {
  role: UserRole;
}

export interface UpdateAccountStatusPayload {
  status: AccountStatus;
  reason?: string;
}

export interface AdminUsersResponse extends PaginatedResponse<AdminUser> {
  summary?: AdminUserSummary;
}

export type AdminUserDetailResponse = ApiResponse<AdminUserDetails>;

// ==================================================
// DOCTOR APPLICATIONS & VERIFICATION TYPES
// ==================================================

export type DoctorApplicationStatus = "pending" | "approved" | "rejected";
export type AdminDoctorTab = "all" | "pending" | "approved" | "rejected";
export type AdminDoctorVerificationFilter = "all" | "verified" | "unverified";
export type AdminDoctorAccountFilter = "all" | "active" | "suspended";
export type AdminDoctorSortOption =
  | "newest"
  | "oldest"
  | "name_asc"
  | "experience_desc";

export interface AdminDoctorItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  profileImage?: string | null;
  professionalTitle: string;
  departmentId: string;
  departmentName: string;
  registrationNumber: string;
  experience: number;
  applicationStatus: DoctorApplicationStatus;
  isVerified: boolean;
  accountStatus: AccountStatus;
  submittedAt: string;
  reviewedAt?: string | null;
  isDemoPreview?: boolean;
}

export interface DoctorReviewDetails extends AdminDoctorItem {
  phone?: string | null;
  specialization: string;
  biography: string;
  medicalConditions: string[];
  qualifications: OperatorQualificationEntry[];
  clinicId?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  city: string;
  consultationFee: number;
  consultationModes: ConsultationMode[];
  documents: UploadedVerificationDocument[];
  rejectionReason?: string | null;
  previousDecision?: string | null;
  resubmittedAt?: string | null;
  suspensionReason?: string | null;
}

export interface AdminDoctorSummary {
  totalDoctors: number;
  pendingApplications: number;
  approvedDoctors: number;
  rejectedApplications: number;
  verifiedDoctors: number;
  suspendedDoctors: number;
}

export interface AdminDoctorFilters {
  tab: AdminDoctorTab;
  search?: string;
  departmentId?: string;
  verification: AdminDoctorVerificationFilter;
  accountStatus: AdminDoctorAccountFilter;
  sort: AdminDoctorSortOption;
  page: number;
  limit: number;
}

export interface ApproveDoctorPayload {
  reviewedChecklist: boolean;
}

export interface RejectDoctorPayload {
  reason: string;
}

export interface VerifyDoctorPayload {
  isVerified: boolean;
  reason?: string;
}

export interface AdminDoctorsResponse
  extends PaginatedResponse<AdminDoctorItem> {
  summary?: AdminDoctorSummary;
}

export type AdminDoctorDetailResponse = ApiResponse<DoctorReviewDetails>;

// ==================================================
// MEDICAL DEPARTMENT MANAGEMENT TYPES
// ==================================================

export type AdminDepartmentStatusFilter = "all" | "active" | "inactive";
export type AdminDepartmentSortOption = "name_asc" | "newest";

export interface AdminDepartment extends MedicalDepartment {
  createdAt?: string | null;
  updatedAt?: string | null;
  isDemoPreview?: boolean;
}

export interface AdminDepartmentSummary {
  totalDepartments: number;
  activeDepartments: number;
  inactiveDepartments: number;
  assignedDoctorsCount?: number | null;
}

export interface AdminDepartmentFilters {
  search?: string;
  status: AdminDepartmentStatusFilter;
  sort: AdminDepartmentSortOption;
}

export interface CreateDepartmentPayload {
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
}

export type UpdateDepartmentPayload = Partial<CreateDepartmentPayload>;

export interface AdminDepartmentsResponse
  extends ApiResponse<AdminDepartment[]> {
  summary?: AdminDepartmentSummary;
}

export type AdminDepartmentMutationResponse = ApiResponse<AdminDepartment>;
