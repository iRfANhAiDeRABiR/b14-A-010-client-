import type {
  AccountStatus,
  ApiResponse,
  UserRole,
  VerificationStatus,
} from "@/types";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  profileImage: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
  verificationStatus?: VerificationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfilePayload {
  name: string;
  phone: string;
  bio: string;
}

export interface AvatarUploadResult {
  profileImage: string;
}

export type ProfileResponse = ApiResponse<UserProfile>;
export type UpdateProfileResponse = ApiResponse<UserProfile>;
export type AvatarUploadResponse = ApiResponse<AvatarUploadResult>;
