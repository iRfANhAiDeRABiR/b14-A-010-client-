import * as React from "react";
import { googleLogout } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

const mockReplace = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    refresh: mockRefresh,
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  googleLogout: vi.fn(),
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

const MOCK_OPERATOR: AuthUser = {
  id: "doc_99",
  name: "Dr. Mahfuz Ahmed",
  email: "mahfuz@caresync.example",
  profileImage: "https://example.com/mahfuz.jpg",
  role: "operator",
  accountStatus: "active",
  verificationStatus: "Verified",
};

function AuthStateHarness({ onError }: { onError?: (err: unknown) => void }) {
  const auth = useAuth();

  return (
    <div>
      <span data-testid="status">{auth.status}</span>
      <span data-testid="loading">{String(auth.isLoading)}</span>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="unavailable">{String(auth.isUnavailable)}</span>
      <span data-testid="role">{auth.role ?? "none"}</span>
      <span data-testid="user-name">{auth.user?.name ?? "guest"}</span>
      <button
        type="button"
        onClick={() => {
          void auth.refetchUser();
        }}
      >
        Refetch
      </button>
      <button
        type="button"
        onClick={() => {
          auth.logout().catch((error) => {
            onError?.(error);
          });
        }}
      >
        Sign out
      </button>
    </div>
  );
}

function setupHarness(onError?: (err: unknown) => void) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthStateHarness onError={onError} />
      </AuthProvider>
    </QueryClientProvider>
  );

  return { queryClient, ...view };
}

describe("AuthProvider and useAuth state management (isolated mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts in initializing state and transitions to authenticated on 200 /auth/me", async () => {
    let resolveMe!: (value: {
      success: boolean;
      message: string;
      data: { user: AuthUser };
    }) => void;

    vi.mocked(authService.getCurrentUser).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveMe = resolve;
        })
    );

    setupHarness();

    expect(screen.getByTestId("status")).toHaveTextContent("initializing");
    expect(screen.getByTestId("loading")).toHaveTextContent("true");

    resolveMe({
      success: true,
      message: "Authenticated",
      data: { user: MOCK_OPERATOR },
    });

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });

    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
    expect(screen.getByTestId("role")).toHaveTextContent("operator");
    expect(screen.getByTestId("user-name")).toHaveTextContent(
      "Dr. Mahfuz Ahmed"
    );
  });

  it("treats 401 /auth/me as clean unauthenticated guest state without error toast", async () => {
    vi.mocked(authService.getCurrentUser).mockRejectedValueOnce(
      new ApiClientError({ status: 401, message: "Unauthorized" })
    );

    setupHarness();

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("unavailable")).toHaveTextContent("false");
    expect(toast.error).not.toHaveBeenCalled();
    expect(toast.info).not.toHaveBeenCalled();
  });

  it("distinguishes unavailable backend from confirmed unauthenticated logout", async () => {
    vi.mocked(authService.getCurrentUser).mockRejectedValueOnce(
      new ApiClientError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Network failure",
        isNetworkError: true,
      })
    );

    setupHarness();

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unavailable");
    });

    expect(screen.getByTestId("unavailable")).toHaveTextContent("true");
  });

  it("supports restoring user session via refetchUser", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.getCurrentUser)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 0,
          message: "Offline",
          isNetworkError: true,
        })
      )
      .mockResolvedValueOnce({
        success: true,
        message: "Restored",
        data: { user: MOCK_OPERATOR },
      });

    setupHarness();

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unavailable");
    });

    await user.click(screen.getByRole("button", { name: /refetch/i }));

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
    expect(screen.getByTestId("user-name")).toHaveTextContent(
      "Dr. Mahfuz Ahmed"
    );
  });

  it("clears private cached queries, clears Google state, and redirects on logout success", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.getCurrentUser).mockResolvedValueOnce({
      success: true,
      message: "Authenticated",
      data: { user: MOCK_OPERATOR },
    });
    vi.mocked(authService.logout).mockResolvedValueOnce({
      success: true,
      message: "Signed out",
      data: null,
    });

    const { queryClient } = setupHarness();
    queryClient.setQueryData(["appointments", "private"], [{ id: "apt_1" }]);

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });

    await user.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });

    expect(authService.logout).toHaveBeenCalledTimes(1);
    expect(googleLogout).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(["appointments", "private"])).toBeUndefined();
    expect(toast.success).toHaveBeenCalledWith(
      "You have been signed out successfully."
    );
    expect(mockReplace).toHaveBeenCalledWith("/");
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("does not display false logout success when backend logout fails", async () => {
    const user = userEvent.setup();
    const onLogoutError = vi.fn();

    vi.mocked(authService.getCurrentUser).mockResolvedValueOnce({
      success: true,
      message: "Authenticated",
      data: { user: MOCK_OPERATOR },
    });
    vi.mocked(authService.logout).mockRejectedValueOnce(
      new ApiClientError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Offline",
        isNetworkError: true,
      })
    );

    setupHarness(onLogoutError);

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });

    await user.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(onLogoutError).toHaveBeenCalledTimes(1);
    });

    expect(toast.success).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
