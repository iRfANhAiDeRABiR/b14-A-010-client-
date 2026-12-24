import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RegisterForm } from "@/features/auth/components/register-form";
import {
  publicRoleSchema,
  registrationPasswordSchema,
} from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/register",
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

function renderRegisterForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RegisterForm />
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("RegisterForm and registration schema (isolated mocked backend)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(authService.getCurrentUser).mockRejectedValue(
      new ApiClientError({ status: 401, message: "Unauthorized" })
    );
  });

  it("rejects admin and invalid roles in schema and omits admin option from UI", () => {
    expect(publicRoleSchema.safeParse("admin").success).toBe(false);
    expect(publicRoleSchema.safeParse("superadmin").success).toBe(false);
    expect(publicRoleSchema.safeParse("patient").success).toBe(true);
    expect(publicRoleSchema.safeParse("operator").success).toBe(true);

    renderRegisterForm();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });

  it("validates password strictly to assignment rules (6+ chars, 1 uppercase, 1 lowercase)", () => {
    expect(registrationPasswordSchema.safeParse("Abcde").success).toBe(false);
    expect(registrationPasswordSchema.safeParse("abcdef").success).toBe(false);
    expect(registrationPasswordSchema.safeParse("ABCDEF").success).toBe(false);
    expect(registrationPasswordSchema.safeParse("Abcdef").success).toBe(true);
  });

  it("validates empty name, invalid email, and empty/invalid profile image URL", async () => {
    const user = userEvent.setup();
    renderRegisterForm();

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText("Full name is required.")
    ).toBeInTheDocument();
    expect(screen.getByText("Email address is required.")).toBeInTheDocument();
    expect(
      screen.getByText("Profile image URL is required.")
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.type(
      screen.getByLabelText(/profile image url/i),
      "javascript:alert(1)"
    );
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText("Please enter a valid email address.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Please enter a valid HTTP or HTTPS image URL.")
    ).toBeInTheDocument();
  });

  it("validates password length, missing uppercase, and missing lowercase via form", async () => {
    const user = userEvent.setup();
    renderRegisterForm();

    const passwordInput = screen.getByLabelText(/^password$/i);

    await user.type(passwordInput, "Abcde");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(
      await screen.findByText("Password must be at least 6 characters.")
    ).toBeInTheDocument();

    await user.clear(passwordInput);
    await user.type(passwordInput, "abcdef");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(
      await screen.findByText(
        "Password must include at least one uppercase letter."
      )
    ).toBeInTheDocument();

    await user.clear(passwordInput);
    await user.type(passwordInput, "ABCDEF");
    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(
      await screen.findByText(
        "Password must include at least one lowercase letter."
      )
    ).toBeInTheDocument();
  });

  it("submits patient registration with valid 6-char password without sending confirmPassword", async () => {
    const user = userEvent.setup();
    const createdPatient: AuthUser = {
      id: "pat_1",
      name: "Nadia Rahman",
      email: "nadia@example.com",
      profileImage: "https://example.com/nadia.jpg",
      role: "patient",
      accountStatus: "active",
    };

    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: "Account created",
      data: { user: createdPatient },
    });

    renderRegisterForm();

    expect(screen.getByRole("radio", { name: /^patient/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    await user.type(screen.getByLabelText(/full name/i), "Nadia Rahman");
    await user.type(
      screen.getByLabelText(/email address/i),
      "nadia@example.com"
    );
    await user.type(
      screen.getByLabelText(/profile image url/i),
      "https://example.com/nadia.jpg"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.type(screen.getByLabelText(/confirm password/i), "Abcdef");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        name: "Nadia Rahman",
        email: "nadia@example.com",
        password: "Abcdef",
        role: "patient",
        profileImage: "https://example.com/nadia.jpg",
      });
    });

    const sentPayload = vi.mocked(authService.register).mock.calls[0][0];
    expect("confirmPassword" in sentPayload).toBe(false);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/patient");
    });
  });

  it("supports doctor/operator selection, displays verification note, and submits operator role", async () => {
    const user = userEvent.setup();
    const createdDoctor: AuthUser = {
      id: "doc_1",
      name: "Dr. Farhana Karim",
      email: "farhana@example.com",
      profileImage: "https://example.com/farhana.jpg",
      role: "operator",
      accountStatus: "active",
      verificationStatus: "Pending",
    };

    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: "Account created",
      data: { user: createdDoctor },
    });

    renderRegisterForm();

    await user.click(
      screen.getByRole("radio", { name: /doctor \/ provider/i })
    );

    expect(
      screen.getByText(/administrator verification before consultation slots/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), "Dr. Farhana Karim");
    await user.type(
      screen.getByLabelText(/email address/i),
      "farhana@example.com"
    );
    await user.type(
      screen.getByLabelText(/profile image url/i),
      "https://example.com/farhana.jpg"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.type(screen.getByLabelText(/confirm password/i), "Abcdef");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith(
        expect.objectContaining({ role: "operator" })
      );
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/operator");
    });
  });

  it("displays friendly error on duplicate email response", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.register).mockRejectedValueOnce(
      new ApiClientError({
        status: 409,
        code: "EMAIL_ALREADY_EXISTS",
        message: "Duplicate email",
      })
    );

    renderRegisterForm();

    await user.type(screen.getByLabelText(/full name/i), "Nadia Rahman");
    await user.type(
      screen.getByLabelText(/email address/i),
      "existing@example.com"
    );
    await user.type(
      screen.getByLabelText(/profile image url/i),
      "https://example.com/nadia.jpg"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Abcdef");
    await user.type(screen.getByLabelText(/confirm password/i), "Abcdef");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText("An account with this email already exists.")
    ).toBeInTheDocument();
  });
});
