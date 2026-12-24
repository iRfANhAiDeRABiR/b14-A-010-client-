import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { SaveDoctorButton } from "@/features/saved-specialists/components/save-doctor-button";
import { SavedDoctorsGrid } from "@/features/saved-specialists/components/saved-doctors-grid";
import { savedSpecialistsQueryKey } from "@/features/saved-specialists/hooks/use-saved-doctors";
import { savedDoctorService } from "@/features/saved-specialists/services/saved-doctor.service";
import { ApiClientError } from "@/lib/api";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/doctors/preview-doc-cardiology-1",
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("@/features/saved-specialists/services/saved-doctor.service", () => ({
  savedDoctorService: {
    getSavedSpecialists: vi.fn(),
    saveSpecialist: vi.fn(),
    removeSavedSpecialist: vi.fn(),
  },
}));

function createTestClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

describe("Saved Specialists / Wishlist (Optional Distinction Feature)", () => {
  const doctorA = DEMO_CATALOG_DOCTORS[0];
  const doctorB = DEMO_CATALOG_DOCTORS[1];

  beforeEach(() => {
    vi.resetAllMocks();
    mockAuthState.current = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    };
  });

  it("redirects guests to login with safe returnTo and prompts sign-in without issuing wishlist API calls", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SaveDoctorButton doctor={doctorA} variant="button" />
        </TooltipProvider>
      </QueryClientProvider>
    );

    const saveLink = screen.getByRole("link", {
      name: new RegExp(`save ${doctorA.fullName}`, "i"),
    });
    expect(saveLink).toHaveAttribute(
      "href",
      "/login?returnTo=%2Fdoctors%2Fpreview-doc-cardiology-1"
    );

    await user.click(saveLink);
    expect(toast.info).toHaveBeenCalledWith(
      "Sign in to save your favorite specialists.",
      expect.anything()
    );
    expect(savedDoctorService.saveSpecialist).not.toHaveBeenCalled();
    expect(savedDoctorService.getSavedSpecialists).not.toHaveBeenCalled();
  });

  it("blocks unauthorized operator and admin wishlist mutations completely", () => {
    const queryClient = createTestClient();
    mockAuthState.current = {
      user: {
        id: "admin-1",
        name: "Admin User",
        email: "admin@example.com",
        profileImage: null,
        role: "admin",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
    };

    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SaveDoctorButton doctor={doctorA} variant="icon" />
        </TooltipProvider>
      </QueryClientProvider>
    );

    // Compact icon variant hidden for admin/operator
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    // Button variant disabled with explanation
    rerender(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SaveDoctorButton doctor={doctorA} variant="button" />
        </TooltipProvider>
      </QueryClientProvider>
    );

    expect(screen.getByRole("button")).toBeDisabled();
    expect(savedDoctorService.getSavedSpecialists).not.toHaveBeenCalled();
  });

  it("performs optimistic save & remove, prevents duplicate clicks, and rolls back ONLY the failed specialist on error", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    mockAuthState.current = {
      user: {
        id: "patient-1",
        name: "Patient One",
        email: "p1@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    vi.mocked(savedDoctorService.getSavedSpecialists).mockResolvedValue([]);

    // Doctor A succeeds, Doctor B fails -> Doctor A must stay saved while Doctor B rolls back!
    let resolveA!: (val: { doctorId: string; saved: boolean }) => void;
    let rejectB!: (err: unknown) => void;

    vi.mocked(savedDoctorService.saveSpecialist).mockImplementation((id) => {
      if (id === doctorA.id) {
        return new Promise((res) => {
          resolveA = res;
        });
      }
      return new Promise((_res, rej) => {
        rejectB = rej;
      });
    });

    render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SaveDoctorButton doctor={doctorA} variant="button" />
          <SaveDoctorButton doctor={doctorB} variant="button" />
        </TooltipProvider>
      </QueryClientProvider>
    );

    const btnA = await screen.findByRole("button", {
      name: new RegExp(`save ${doctorA.fullName}`, "i"),
    });
    const btnB = screen.getByRole("button", {
      name: new RegExp(`save ${doctorB.fullName}`, "i"),
    });

    // Click A and rapid duplicate click A (should only trigger ONE request)
    await user.click(btnA);
    await user.click(btnA);
    expect(savedDoctorService.saveSpecialist).toHaveBeenCalledTimes(1);

    // Optimistic state is already Saved
    expect(
      screen.getByRole("button", {
        name: new RegExp(`remove ${doctorA.fullName}`, "i"),
      })
    ).toHaveAttribute("aria-pressed", "true");

    // Concurrently save B
    await user.click(btnB);
    expect(savedDoctorService.saveSpecialist).toHaveBeenCalledTimes(2);

    // Resolve A & reject B
    resolveA({ doctorId: doctorA.id, saved: true });
    rejectB(new ApiClientError({ status: 500, message: "DB error" }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Specialist saved successfully.",
        expect.anything()
      );
      expect(toast.error).toHaveBeenCalledWith(
        "Unable to update your saved specialists. Please try again.",
        expect.anything()
      );
    });

    // Doctor A remains saved, Doctor B rolled back cleanly!
    const cached = queryClient.getQueryData(
      savedSpecialistsQueryKey("patient-1")
    ) as Array<{ id: string }>;
    expect(cached.map((d) => d.id)).toEqual([doctorA.id]);
  });

  it("renders SavedDoctorsGrid count, transitions to empty state when removing the last specialist, and isolates accounts", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    mockAuthState.current = {
      user: {
        id: "patient-a",
        name: "Patient A",
        email: "pa@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    vi.mocked(savedDoctorService.getSavedSpecialists).mockResolvedValueOnce([
      { ...doctorA, savedAt: "2026-12-24T10:00:00Z" },
    ]);
    vi.mocked(savedDoctorService.removeSavedSpecialist).mockResolvedValueOnce({
      doctorId: doctorA.id,
      saved: false,
    });

    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SavedDoctorsGrid />
        </TooltipProvider>
      </QueryClientProvider>
    );

    expect(
      await screen.findByText("1 saved specialist")
    ).toBeInTheDocument();
    expect(screen.getByText(doctorA.fullName)).toBeInTheDocument();

    // Remove the last saved specialist -> transitions immediately to empty state
    const removeBtn = screen.getByRole("button", {
      name: new RegExp(`remove ${doctorA.fullName}`, "i"),
    });
    await user.click(removeBtn);

    expect(
      await screen.findByRole("heading", { name: /your saved list is empty/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore specialists/i })
    ).toHaveAttribute("href", "/doctors");

    // Switch to Patient B -> separate account-scoped cache key queried cleanly
    vi.mocked(savedDoctorService.getSavedSpecialists).mockResolvedValueOnce([
      { ...doctorB, savedAt: "2026-12-24T11:00:00Z" },
    ]);
    mockAuthState.current = {
      user: {
        id: "patient-b",
        name: "Patient B",
        email: "pb@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    rerender(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SavedDoctorsGrid />
        </TooltipProvider>
      </QueryClientProvider>
    );

    expect(await screen.findByText(doctorB.fullName)).toBeInTheDocument();
    expect(screen.queryByText(doctorA.fullName)).not.toBeInTheDocument();
  });
});
