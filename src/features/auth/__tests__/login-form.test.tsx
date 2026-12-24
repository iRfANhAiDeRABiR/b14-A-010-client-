import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/features/auth/components/login-form";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

const mockReplace = vi.fn();
const mockRefresh = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    refresh: mockRefresh,
  }),
  useSearchParams: () => mockSearchParams,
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

const MOCK_PATIENT: AuthUser = {
  id: "user_patient_1",
  name: "Tariq Hasan",
  email: "patient@example.com",
  profileImage: "https://example.com/avatar.jpg",
  role: "patient",
  accountStatus: "active",
};

function renderLoginForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("LoginForm (isolated mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams();
    vi.mocked(authService.getCurrentUser).mockRejectedValue(
      new ApiClientError({ status: 401, message: "Unauthorized" })
    );
  });

  it("shows validation errors for empty email and empty password", async () => {
    const user = userEvent.setup();
    renderLoginForm();

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText("Email address is required.")
    ).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it("shows validation error for invalid email format", async () => {
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/email address/i), "invalid-email");
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText("Please enter a valid email address.")
    ).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it("toggles password visibility while preserving value and without submitting", async () => {
    const user = userEvent.setup();
    renderLoginForm();

    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, "SecretPass");
    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleButton = screen.getByRole("button", { name: /show password/i });
    await user.click(toggleButton);

    expect(passwordInput).toHaveAttribute("type", "text");
    expect(passwordInput).toHaveValue("SecretPass");
    expect(authService.login).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute("type", "password");
    expect(passwordInput).toHaveValue("SecretPass");
  });

  it("submits credentials on mocked login success and redirects to role dashboard", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockResolvedValueOnce({
      success: true,
      message: "Authentication successful",
      data: { user: MOCK_PATIENT },
    });

    renderLoginForm();

    await user.type(
      screen.getByLabelText(/email address/i),
      "patient@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: "patient@example.com",
        password: "Abcdef",
      });
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/patient");
    });
  });

  it("displays user-friendly message on incorrect credentials", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockRejectedValueOnce(
      new ApiClientError({
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      })
    );

    renderLoginForm();

    await user.type(
      screen.getByLabelText(/email address/i),
      "patient@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "WrongPass");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText("The email or password you entered is incorrect.")
    ).toBeInTheDocument();
  });

  it("displays connection message on network failure", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockRejectedValueOnce(
      new ApiClientError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Network Error",
        isNetworkError: true,
      })
    );

    renderLoginForm();

    await user.type(
      screen.getByLabelText(/email address/i),
      "patient@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText(
        "We couldn't connect to the server. Please try again."
      )
    ).toBeInTheDocument();
  });

  it("prevents duplicate login submissions while a request is pending", async () => {
    const user = userEvent.setup();
    let resolveLogin!: (value: {
      success: boolean;
      message: string;
      data: { user: AuthUser };
    }) => void;

    vi.mocked(authService.login).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    renderLoginForm();

    await user.type(
      screen.getByLabelText(/email address/i),
      "patient@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");

    const submitButton = screen.getByRole("button", { name: /^sign in$/i });
    await user.dblClick(submitButton);

    expect(authService.login).toHaveBeenCalledTimes(1);
    expect(submitButton).toBeDisabled();

    resolveLogin({
      success: true,
      message: "OK",
      data: { user: MOCK_PATIENT },
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/patient");
    });
  });
});
