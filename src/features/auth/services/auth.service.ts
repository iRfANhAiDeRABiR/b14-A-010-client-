import { api } from "@/lib/api";
import type {
  AuthResponse,
  GoogleLoginPayload,
  LoginPayload,
  LogoutResponse,
  RegisterPayload,
} from "@/features/auth/types/auth.types";

const AUTH_ENDPOINTS = {
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  GOOGLE: "/auth/google",
  ME: "/auth/me",
  LOGOUT: "/auth/logout",
} as const;

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return api.post<AuthResponse, RegisterPayload>(
      AUTH_ENDPOINTS.REGISTER,
      payload
    );
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    return api.post<AuthResponse, LoginPayload>(AUTH_ENDPOINTS.LOGIN, payload);
  },

  async googleLogin(payload: GoogleLoginPayload): Promise<AuthResponse> {
    return api.post<AuthResponse, GoogleLoginPayload>(
      AUTH_ENDPOINTS.GOOGLE,
      payload
    );
  },

  async getCurrentUser(signal?: AbortSignal): Promise<AuthResponse> {
    return api.get<AuthResponse>(AUTH_ENDPOINTS.ME, { signal });
  },

  async logout(): Promise<LogoutResponse> {
    return api.post<LogoutResponse>(AUTH_ENDPOINTS.LOGOUT);
  },
};
