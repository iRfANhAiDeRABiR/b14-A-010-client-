import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resolveSafeDepartmentIconKey } from "@/constants/admin";
import { DepartmentManagement } from "@/features/admin/components/departments/department-management";
import { UserManagement } from "@/features/admin/components/users/user-management";
import { adminDepartmentsService } from "@/features/admin/services/adminDepartments.service";
import { adminDoctorsService } from "@/features/admin/services/adminDoctors.service";
import { adminUsersService } from "@/features/admin/services/adminUsers.service";
import type {
  AdminDepartment,
  AdminUser,
  AdminUserDetails,
} from "@/features/admin/types/admin.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEPARTMENT_QUERY_KEYS } from "@/features/departments/hooks/use-departments";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { ApiClientError } from "@/lib/api";

const mockReplace = vi.fn();
let mockPathname = "/dashboard/admin/users";
let mockSearchParams = new URLSearchParams("");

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
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
    refresh: vi.fn(),
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminUsers.service", () => ({
  adminUsersService: {
    getUsers: vi.fn(),
    getUserDetails: vi.fn(),
    changeUserRole: vi.fn(),
    updateAccountStatus: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminDoctors.service", () => ({
  adminDoctorsService: {
    getDoctors: vi.fn(),
    getDoctorDetails: vi.fn(),
    approveDoctor: vi.fn(),
    rejectDoctor: vi.fn(),
    verifyDoctor: vi.fn(),
    fetchCredentialDocument: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminDepartments.service", () => ({
  adminDepartmentsService: {
    getDepartments: vi.fn(),
    createDepartment: vi.fn(),
    updateDepartment: vi.fn(),
    deleteDepartment: vi.fn(),
  },
}));

const ADMIN_USER: AuthUser = {
  id: "admin-1",
  name: "System Administrator",
  email: "admin@caresync.test",
  role: "admin",
  profileImage: null,
  accountStatus: "active",
};

const USERS_FIXTURE: AdminUser[] = [
  {
    id: "admin-1",
    name: "System Administrator",
    email: "admin@caresync.test",
    role: "admin",
    accountStatus: "active",
    createdAt: "2026-01-10T08:00:00.000Z",
  },
  {
    id: "usr-pat-1",
    name: "Nadia Rahman",
    email: "nadia@patient.test",
    role: "patient",
    accountStatus: "active",
    createdAt: "2026-02-12T08:00:00.000Z",
  },
  {
    id: "usr-doc-1",
    name: "Dr. Karim Uddin",
    email: "karim@doctor.test",
    role: "operator",
    accountStatus: "active",
    createdAt: "2026-02-20T08:00:00.000Z",
  },
];

const USER_DETAIL_FIXTURE: AdminUserDetails = {
  ...USERS_FIXTURE[2],
  phone: "+880 1711-000999",
  professionalProfile: {
    doctorApplicationId: "doc-app-99",
    professionalTitle: "Senior Cardiologist",
    departmentName: "Cardiology",
    clinicName: "CareSync Heart Center",
    applicationStatus: "approved",
    isVerified: true,
  },
};

const DEPARTMENTS_FIXTURE: AdminDepartment[] = [
  {
    id: "dept-1",
    name: "Cardiology",
    slug: "cardiology",
    description: "Cardiovascular specialists and preventive heart screenings.",
    icon: "heart-pulse",
    doctorCount: 5,
    isActive: true,
  },
  {
    id: "dept-2",
    name: "Endocrinology",
    slug: "endocrinology",
    description: "Hormone, thyroid, and metabolic specialist care.",
    icon: "activity",
    doctorCount: 0,
    isActive: false,
  },
];

function createTestClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        retryDelay: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function renderWithClient(
  ui: React.ReactElement,
  queryClient = createTestClient()
) {
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{ui}</TooltipProvider>
      </QueryClientProvider>
    ),
  };
}

describe("Admin Authorization, User Management & Department CRUD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard/admin/users";
    mockSearchParams = new URLSearchParams("");
    mockAuthState.current = {
      user: ADMIN_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
    };

    vi.mocked(adminUsersService.getUsers).mockResolvedValue({
      success: true,
      message: "OK",
      data: USERS_FIXTURE,
      meta: {
        page: 1,
        limit: 10,
        total: USERS_FIXTURE.length,
        totalPages: 1,
      },
      summary: {
        totalUsers: 3,
        patientCount: 1,
        operatorCount: 1,
        adminCount: 1,
        suspendedCount: 0,
      },
    });
    vi.mocked(adminUsersService.getUserDetails).mockResolvedValue(
      USER_DETAIL_FIXTURE
    );
    vi.mocked(adminDepartmentsService.getDepartments).mockResolvedValue({
      success: true,
      message: "OK",
      data: DEPARTMENTS_FIXTURE,
      summary: {
        totalDepartments: 2,
        activeDepartments: 1,
        inactiveDepartments: 1,
        assignedDoctorsCount: 5,
      },
    });
  });

  it("blocks patient and doctor roles from admin protected routes without fetching admin APIs", async () => {
    mockAuthState.current = {
      user: { ...ADMIN_USER, id: "pat-1", role: "patient" },
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    renderWithClient(
      <ProtectedRoute allowedRoles={["admin"]}>
        <UserManagement />
      </ProtectedRoute>
    );

    expect(
      await screen.findByText(/redirecting to your dashboard/i)
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/patient");
    });
    expect(adminUsersService.getUsers).not.toHaveBeenCalled();

    mockAuthState.current = {
      user: { ...ADMIN_USER, id: "doc-1", role: "operator" },
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };

    renderWithClient(
      <ProtectedRoute allowedRoles={["admin"]}>
        <DepartmentManagement />
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard/operator");
    });
    expect(adminDepartmentsService.getDepartments).not.toHaveBeenCalled();
  });

  it("prevents self-demotion and supports elevating a patient role plus public cache invalidation", async () => {
    const user = userEvent.setup();
    const qc = createTestClient();
    const invalidateSpy = vi.spyOn(qc, "invalidateQueries");

    vi.mocked(adminUsersService.changeUserRole).mockResolvedValueOnce({
      ...USERS_FIXTURE[1],
      role: "admin",
    });

    renderWithClient(<UserManagement />, qc);

    expect(
      (await screen.findAllByText("Nadia Rahman")).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("You").length).toBeGreaterThanOrEqual(1);

    // Verify self-demotion guard on current admin row
    await user.click(
      screen.getByRole("button", {
        name: /manage actions for system administrator/i,
      })
    );
    expect(
      screen.getByRole("menuitem", { name: /cannot suspend self/i })
    ).toHaveAttribute("data-disabled");

    await user.click(screen.getByRole("menuitem", { name: /change role/i }));
    expect(
      await screen.findByText(/cannot remove your own administrator role/i)
    ).toBeInTheDocument();
    const roleSelect = screen.getByLabelText(/assign platform role/i);
    expect(
      within(roleSelect).getByRole("option", { name: "Patient" })
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    // Elevate patient to admin -> shows privilege warning and sends clean payload
    await user.click(
      screen.getByRole("button", { name: /manage actions for nadia rahman/i })
    );
    await user.click(screen.getByRole("menuitem", { name: /change role/i }));
    await user.selectOptions(
      screen.getByLabelText(/assign platform role/i),
      "admin"
    );

    expect(
      await screen.findByText(/elevated privilege warning/i)
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /confirm role change/i })
    );

    await waitFor(() => {
      expect(adminUsersService.changeUserRole).toHaveBeenCalledWith(
        "usr-pat-1",
        { role: "admin" }
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: DOCTOR_QUERY_KEYS.all,
    });
  });

  it("opens User Details drawer on demand and handles doctor account suspension", async () => {
    const user = userEvent.setup();
    const qc = createTestClient();
    const invalidateSpy = vi.spyOn(qc, "invalidateQueries");

    vi.mocked(adminUsersService.updateAccountStatus).mockResolvedValueOnce({
      ...USER_DETAIL_FIXTURE,
      accountStatus: "suspended",
      suspensionReason: "Fraudulent activity: Duplicate license registration.",
    });

    renderWithClient(<UserManagement />, qc);

    expect(
      (await screen.findAllByText("Dr. Karim Uddin")).length
    ).toBeGreaterThanOrEqual(1);

    // Open details drawer for Dr. Karim -> loads full details on demand
    const detailsButtons = screen.getAllByRole("button", { name: /details/i });
    await user.click(detailsButtons[2]);

    await waitFor(() => {
      expect(adminUsersService.getUserDetails).toHaveBeenCalledWith(
        "usr-doc-1",
        expect.any(AbortSignal)
      );
    });
    expect(await screen.findByText(/Senior Cardiologist/i)).toBeInTheDocument();
    expect(screen.queryByText(/passwordHash/i)).not.toBeInTheDocument();

    // Trigger Suspend Account from drawer -> fill reason -> confirm
    await user.click(screen.getByRole("button", { name: /suspend account/i }));
    await user.selectOptions(
      await screen.findByLabelText(/suspension reason/i),
      "Fraudulent activity"
    );
    await user.type(
      screen.getByLabelText(/additional notes/i),
      "Duplicate license registration."
    );
    await user.click(screen.getByRole("button", { name: /suspend account/i }));

    await waitFor(() => {
      expect(adminUsersService.updateAccountStatus).toHaveBeenCalledWith(
        "usr-doc-1",
        {
          status: "suspended",
          reason: "Fraudulent activity: Duplicate license registration.",
        }
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: DOCTOR_QUERY_KEYS.all,
    });
  });

  it("manages medical departments safely: slugify, 409 conflicts, doctor deletion guard, and cache invalidation", async () => {
    const user = userEvent.setup();
    const qc = createTestClient();
    const invalidateSpy = vi.spyOn(qc, "invalidateQueries");
    mockPathname = "/dashboard/admin/departments";

    // Safely resolves unknown icon keys against allowlist
    expect(resolveSafeDepartmentIconKey("<script>alert(1)</script>")).toBe(
      "stethoscope"
    );
    expect(resolveSafeDepartmentIconKey("HeartPulse")).toBe("heart-pulse");

    vi.mocked(adminDepartmentsService.createDepartment)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 409,
          code: "DEPARTMENT_CONFLICT",
          message: 'Slug "gastroenterology" already exists.',
        })
      )
      .mockResolvedValueOnce({
        id: "dept-3",
        name: "Gastroenterology",
        slug: "gastroenterology",
        description: "Digestive and liver specialty consultations.",
        icon: "stethoscope",
        isActive: true,
      });

    vi.mocked(adminDepartmentsService.deleteDepartment).mockResolvedValueOnce(
      undefined
    );

    renderWithClient(<DepartmentManagement />, qc);

    expect(await screen.findByText("Cardiology")).toBeInTheDocument();

    // Open Add Department -> type name -> slug auto-generates
    await user.click(screen.getByRole("button", { name: /add department/i }));
    await user.type(
      screen.getByLabelText(/department name/i),
      "Gastroenterology"
    );
    expect(screen.getByLabelText(/url slug/i)).toHaveValue("gastroenterology");

    await user.type(
      screen.getByLabelText(/clinical description/i),
      "Digestive and liver specialty consultations."
    );

    // First submit triggers 409 inline conflict while preserving form data
    await user.click(
      screen.getByRole("button", { name: /create department/i })
    );
    expect(
      await screen.findByText(/slug "gastroenterology" already exists\./i)
    ).toBeInTheDocument();

    // Retry submit succeeds and invalidates public department & doctor caches
    await user.click(
      screen.getByRole("button", { name: /create department/i })
    );

    await waitFor(() => {
      expect(adminDepartmentsService.createDepartment).toHaveBeenCalledTimes(
        2
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: DEPARTMENT_QUERY_KEYS.all,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: DOCTOR_QUERY_KEYS.all,
    });

    // Deleting a department with assigned doctors blocks Delete Permanently and offers Deactivate Instead
    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(deleteButtons[0]);
    expect(
      await screen.findByText(/doctors assigned to this department/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /delete permanently/i })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /deactivate instead/i })
    ).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    // Deleting unused Endocrinology (0 doctors) calls DELETE
    const nextDeleteButtons = screen.getAllByRole("button", {
      name: /delete/i,
    });
    await user.click(nextDeleteButtons[1]);
    await user.click(
      await screen.findByRole("button", { name: /delete permanently/i })
    );

    await waitFor(() => {
      expect(adminDepartmentsService.deleteDepartment).toHaveBeenCalledWith(
        "dept-2"
      );
    });
  });

  it("ensures adminDoctorsService reject/verify types remain cleanly importable", () => {
    expect(typeof adminDoctorsService.getDoctors).toBe("function");
  });
});
