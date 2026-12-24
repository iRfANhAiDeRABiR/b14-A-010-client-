import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GoogleLoginButton } from "@/features/auth/components/google-login-button";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

const mockGoogleClientId = vi.hoisted(() => ({ value: "" }));

vi.mock("@/lib/env", () => ({
  publicEnv: {
    appUrl: "http://localhost:3000",
    get googleClientId() {
      return mockGoogleClientId.value;
    },
    socialUrls: { x: null, facebook: null, instagram: null, linkedin: null },
  },
  getServerApiOrigin: () => "http://localhost:5000",
}));

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  googleLogout: vi.fn(),
  GoogleLogin: ({
    onSuccess,
    onError,
  }: {
    onSuccess: (res: { credential?: string }) => void;
    onError: () => void;
  }) => (
    <div>
      <button
        type="button"
        onClick={() => onSuccess({ credential: "MOCK_GOOGLE_ID_TOKEN" })}
      >
        Trigger Google Success
      </button>
      <button type="button" onClick={() => onError()}>
        Trigger Google Cancel
      </button>
    </div>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/login",
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "light",
    resolvedTheme: "light",
    setTheme: vi.fn(),
  }),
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

function renderGoogleButton(props: React.ComponentProps<typeof GoogleLoginButton>) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <GoogleLoginButton {...props} />
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("GoogleLoginButton (isolated mocked GIS & backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGoogleClientId.value = "";
    vi.mocked(authService.getCurrentUser).mockRejectedValue(
      new ApiClientError({ status: 401, message: "Unauthorized" })
    );
  });

  it("renders a graceful unavailable state when NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing", () => {
    renderGoogleButton({ mode: "login" });

    const disabledBtn = screen.getByRole("button", {
      name: /continue with google/i,
    });
    expect(disabledBtn).toBeDisabled();
    expect(
      screen.getByText(/NEXT_PUBLIC_GOOGLE_CLIENT_ID/i)
    ).toBeInTheDocument();
  });

  it("exchanges mocked Google ID token with backend and preserves backend-assigned role", async () => {
    const user = userEvent.setup();
    mockGoogleClientId.value = "test-google-client-id.apps.googleusercontent.com";

    const existingAdminFromBackend: AuthUser = {
      id: "admin_1",
      name: "CareSync Admin",
      email: "admin@caresync.com",
      profileImage: "https://example.com/admin.jpg",
      role: "admin",
      accountStatus: "active",
    };

    vi.mocked(authService.googleLogin).mockResolvedValueOnce({
      success: true,
      message: "Authenticated",
      data: { user: existingAdminFromBackend },
    });

    const onSuccess = vi.fn();
    renderGoogleButton({
      mode: "register",
      selectedRole: "patient",
      onSuccess,
    });

    await user.click(
      screen.getByRole("button", { name: /trigger google success/i })
    );

    await waitFor(() => {
      expect(authService.googleLogin).toHaveBeenCalledWith({
        credential: "MOCK_GOOGLE_ID_TOKEN",
        role: "patient",
      });
    });

    // Backend controls existing user's role — frontend receives backend's admin role untouched
    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(existingAdminFromBackend);
    });
  });

  it("handles failed backend verification with clear error message", async () => {
    const user = userEvent.setup();
    mockGoogleClientId.value = "test-google-client-id.apps.googleusercontent.com";

    vi.mocked(authService.googleLogin).mockRejectedValueOnce(
      new ApiClientError({
        status: 401,
        code: "GOOGLE_AUTH_FAILED",
        message: "Invalid token",
      })
    );

    const onError = vi.fn();
    renderGoogleButton({ mode: "login", onError });

    await user.click(
      screen.getByRole("button", { name: /trigger google success/i })
    );

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        "Google sign-in could not be completed. Please try again."
      );
    });
  });

  it("handles Google prompt cancellation cleanly without calling backend", async () => {
    const user = userEvent.setup();
    mockGoogleClientId.value = "test-google-client-id.apps.googleusercontent.com";

    const onError = vi.fn();
    renderGoogleButton({ mode: "login", onError });

    await user.click(
      screen.getByRole("button", { name: /trigger google cancel/i })
    );

    expect(authService.googleLogin).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(
      "Google sign-in could not be completed. Please try again."
    );
  });
});
