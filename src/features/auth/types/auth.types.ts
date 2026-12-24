import type { ApiClientError } from "@/lib/api";
import type {
  AccountStatus,
  ApiResponse,
  UserRole,
  VerificationStatus,
} from "@/types";

export type PublicRegistrationRole = "patient" | "operator";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
  verificationStatus?: VerificationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: PublicRegistrationRole;
  profileImage: string;
}

export interface GoogleLoginPayload {
  credential: string;
  role?: PublicRegistrationRole;
}

export interface AuthUserData {
  user: AuthUser;
}

export type AuthResponse = ApiResponse<AuthUserData>;

export type LogoutResponse = ApiResponse<null>;

export type AuthStatus =
  | "initializing"
  | "authenticated"
  | "unauthenticated"
  | "unavailable";

export interface AuthenticationState {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPending: boolean;
  isError: boolean;
  isUnavailable: boolean;
  error: ApiClientError | null;
  role: UserRole | null;
  isPatient: boolean;
  isOperator: boolean;
  isAdmin: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  googleLogin: (payload: GoogleLoginPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<AuthUser | null>;
}
