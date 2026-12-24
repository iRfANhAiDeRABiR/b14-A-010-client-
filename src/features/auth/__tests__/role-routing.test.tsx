import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GuestRoute } from "@/features/auth/components/guest-route";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  buildLoginRedirectUrl,
  canRoleAccessPath,
  getDashboardPath,
  getSafeReturnToPath,
  resolvePostAuthRedirect,
} from "@/features/auth/utils/auth.utils";
import { ApiClientError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

const mockReplace = vi.fn();
let mockPathname = "/dashboard/patient";
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

vi.mock("@/features/auth/services/auth.service", () => ({
  authService: {
    getCurrentUser: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    googleLogin: vi.fn(),
    logout: vi.fn(),
  },
}));

function makeUser(role: AuthUser["role"]): AuthUser {
  return {
    id: `user_${role}`,
    name: `CareSync ${role}`,
    email: `${role}@example.com`,
    profileImage: null,
    role,
    accountStatus: "active",
  };
}

function renderWithAuth(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{ui}</AuthProvider>
    </QueryClientProvider>
  );
}

describe("Role routing utilities & redirect security", () => {
  it("maps each role to its canonical dashboard path", () => {
    expect(getDashboardPath("patient")).toBe("/dashboard/patient");
    expect(getDashboardPath("operator")).toBe("/dashboard/operator");
    expect(getDashboardPath("admin")).toBe("/dashboard/admin");
  });

  it("enforces role access boundaries across patient, operator, admin, and shared profile routes", () => {
    expect(canRoleAccessPath("patient", "/dashboard/patient")).toBe(true);
    expect(canRoleAccessPath("patient", "/book/doctor123")).toBe(true);
    expect(canRoleAccessPath("patient", "/dashboard/profile")).toBe(true);
    expect(canRoleAccessPath("patient", "/dashboard/admin/users")).toBe(false);
    expect(canRoleAccessPath("patient", "/dashboard/operator/slots")).toBe(
      false
    );

    expect(canRoleAccessPath("operator", "/dashboard/operator/slots")).toBe(
      true
    );
    expect(canRoleAccessPath("operator", "/dashboard/profile")).toBe(true);
    expect(canRoleAccessPath("operator", "/dashboard/patient")).toBe(false);
    expect(canRoleAccessPath("operator", "/book/doctor123")).toBe(false);

    expect(canRoleAccessPath("admin", "/dashboard/admin/doctors")).toBe(true);
    expect(canRoleAccessPath("admin", "/dashboard/profile")).toBe(true);
    expect(canRoleAccessPath("admin", "/dashboard/operator")).toBe(false);
  });

  it("allows valid internal returnTo and blocks malicious or unauthorized redirects", () => {
    expect(resolvePostAuthRedirect("patient", "/book/doctor123")).toBe(
      "/book/doctor123"
    );
    expect(
      resolvePostAuthRedirect("patient", "/dashboard/patient/appointments?tab=upcoming")
    ).toBe("/dashboard/patient/appointments?tab=upcoming");

    // Open redirect & protocol injection attempts
    expect(getSafeReturnToPath("https://evil.com")).toBeNull();
    expect(getSafeReturnToPath("http://evil.com/phish")).toBeNull();
    expect(getSafeReturnToPath("//evil.com")).toBeNull();
    expect(getSafeReturnToPath("/\\evil.com")).toBeNull();
    expect(getSafeReturnToPath("javascript:alert(1)")).toBeNull();
    expect(getSafeReturnToPath("/%2F%2Fevil.com")).toBeNull();
    expect(getSafeReturnToPath("%E0%A4%A")).toBeNull();

    // Auth redirect loop prevention
    expect(getSafeReturnToPath("/login")).toBeNull();
    expect(getSafeReturnToPath("/register")).toBeNull();
    expect(buildLoginRedirectUrl("/login")).toBe("/login");
    expect(buildLoginRedirectUrl("/book/doctor123")).toBe(
      "/login?returnTo=%2Fbook%2Fdoctor123"
    );

    // Wrong role destination falls back to user's own dashboard
    expect(resolvePostAuthRedirect("patient", "/dashboard/admin/users")).toBe(
      "/dashboard/patient"
    );
    expect(resolvePostAuthRedirect("operator", "/book/doctor123")).toBe(
      "/dashboard/operator"
    );
  });
});

describe("ProtectedRoute & GuestRoute components (isolated mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard/patient";
    mockSearchParams = new URLSearchParams();
  });

  it("allows patient, operator, and admin on their respective protected routes", async () => {
    for (const [role, path] of [
      ["patient", "/dashboard/patient"],
      ["operator", "/dashboard/operator/slots"],
      ["admin", "/dashboard/admin/doctors"],
    ] as const) {
      mockPathname = path;
      vi.mocked(authService.getCurrentUser).mockResolvedValueOnce({
        success: true,
        message: "OK",
        data: { user: makeUser(role) },
      });

      const { unmount } = renderWithAuth(
        <ProtectedRoute>
          <div>Protected {role} view</div>
        </ProtectedRoute>
      );

      expect(
        await screen.findByText(`Protected ${role} view`)
      ).toBeInTheDocument();
      expect(mockReplace).not.toHaveBeenCalled();
      unmount();
    }
  });

  it("redirects wrong-role users away from unauthorized dashboard routes", async () => {
    mockPathname = "/dashboard/admin/users";
    vi.mocked(authService.getCurrentUser).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: { user: makeUser("patient") },
    });

    renderWithAuth(
      <ProtectedRoute>
        <div>Secret admin panel</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/patient");
    });
    expect(screen.queryByText("Secret admin panel")).not.toBeInTheDocument();
  });

  it("redirects guests to /login with encoded returnTo destination", async () => {
    mockPathname = "/book/doctor123";
    vi.mocked(authService.getCurrentUser).mockRejectedValueOnce(
      new ApiClientError({ status: 401, message: "Unauthorized" })
    );

    renderWithAuth(
      <ProtectedRoute>
        <div>Booking flow</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/login?returnTo=%2Fbook%2Fdoctor123"
      );
    });
    expect(screen.queryByText("Booking flow")).not.toBeInTheDocument();
  });

  it("redirects already-authenticated users away from GuestRoute to safe returnTo or dashboard", async () => {
    mockPathname = "/login";
    mockSearchParams = new URLSearchParams("returnTo=/book/doctor123");
    vi.mocked(authService.getCurrentUser).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: { user: makeUser("patient") },
    });

    renderWithAuth(
      <GuestRoute>
        <div>Login screen</div>
      </GuestRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/book/doctor123");
    });
    expect(screen.queryByText("Login screen")).not.toBeInTheDocument();
  });
});
