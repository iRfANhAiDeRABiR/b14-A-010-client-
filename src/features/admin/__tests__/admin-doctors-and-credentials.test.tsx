import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { DoctorApplicationDetails } from "@/features/admin/components/doctors/doctor-application-details";
import { DoctorManagement } from "@/features/admin/components/doctors/doctor-management";
import { useAdminNavGroups } from "@/features/admin/hooks/use-admin-nav-groups";
import { adminDepartmentsService } from "@/features/admin/services/adminDepartments.service";
import { adminDoctorsService } from "@/features/admin/services/adminDoctors.service";
import type {
  AdminDoctorItem,
  DoctorReviewDetails,
} from "@/features/admin/types/admin.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DOCTOR_QUERY_KEYS } from "@/features/doctors/hooks/use-featured-doctors";
import { ApiClientError } from "@/lib/api";

const mockReplace = vi.fn();
let mockPathname = "/dashboard/admin/doctors";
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
  },
}));

const ADMIN_USER: AuthUser = {
  id: "admin-review-1",
  name: "Clinical Governance Lead",
  email: "admin@caresync.test",
  role: "admin",
  profileImage: null,
  accountStatus: "active",
};

const DOCTOR_LIST_ITEMS: AdminDoctorItem[] = [
  {
    id: "doc-pending-1",
    userId: "usr-doc-pending",
    name: "Dr. Nusrat Jahan",
    email: "nusrat@doctor.test",
    professionalTitle: "Specialist Pediatrician",
    departmentId: "dept-pediatrics",
    departmentName: "Pediatrics",
    registrationNumber: "BMDC-A-64920",
    experience: 8,
    applicationStatus: "pending",
    isVerified: false,
    accountStatus: "active",
    submittedAt: "2026-03-18T12:30:00.000Z",
  },
  {
    id: "doc-approved-1",
    userId: "usr-doc-approved",
    name: "Dr. Sadia Afrin",
    email: "sadia@doctor.test",
    professionalTitle: "Consultant Dermatologist",
    departmentId: "dept-dermatology",
    departmentName: "Dermatology",
    registrationNumber: "BMDC-A-61042",
    experience: 7,
    applicationStatus: "approved",
    isVerified: false,
    accountStatus: "active",
    submittedAt: "2026-02-20T11:00:00.000Z",
    reviewedAt: "2026-02-22T09:40:00.000Z",
  },
];

const PENDING_DETAILS: DoctorReviewDetails = {
  ...DOCTOR_LIST_ITEMS[0],
  phone: "+880 1711-220403",
  specialization: "Pediatric Immunology & Neonatal Care",
  biography: "Board-certified pediatrician serving families in Dhaka.",
  medicalConditions: ["Childhood Asthma", "Pediatric Allergies"],
  qualifications: [
    {
      degree: "MBBS",
      institution: "Dhaka Medical College",
      year: 2016,
    },
  ],
  clinicId: "clinic-3",
  clinicName: "Greenline Maternal & Child Hospital",
  clinicAddress: "Dhanmondi, Dhaka",
  city: "Dhaka",
  consultationFee: 1100,
  consultationModes: ["In-Person", "Online"],
  previousDecision: "Please submit legible scanned copy of license.",
  resubmittedAt: "2026-03-18T12:30:00.000Z",
  documents: [
    {
      id: "cred-1",
      category: "medical_license",
      fileName: "bmdc-license.pdf",
      mimeType: "application/pdf",
      fileSize: 245120,
      uploadedAt: "2026-03-18T12:25:00.000Z",
    },
    {
      id: "cred-bad",
      category: "professional_certificate",
      fileName: "payload.html",
      mimeType: "text/html",
      fileSize: 1200,
      uploadedAt: "2026-03-18T12:26:00.000Z",
    },
  ],
};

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

function NavBadgeProbe() {
  const workspace = getDashboardWorkspace("admin");
  const groups = useAdminNavGroups("admin", workspace.groups);
  const doctorNav = groups
    .flatMap((g) => g.items)
    .find((i) => i.href === "/dashboard/admin/doctors");

  return (
    <div data-testid="doctor-nav-badge">{doctorNav?.badgeCount ?? 0}</div>
  );
}

describe("Doctor Verification Queue, Credential Viewer & Approval Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard/admin/doctors";
    mockSearchParams = new URLSearchParams("");
    mockAuthState.current = {
      user: ADMIN_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
    };

    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:caresync-preview");
    } else {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:caresync-preview");
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    } else {
      vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    }

    vi.mocked(adminDepartmentsService.getDepartments).mockResolvedValue({
      success: true,
      message: "OK",
      data: [
        {
          id: "dept-pediatrics",
          name: "Pediatrics",
          slug: "pediatrics",
          description: "Child care",
          icon: "baby",
          isActive: true,
        },
      ],
    });

    vi.mocked(adminDoctorsService.getDoctors).mockResolvedValue({
      success: true,
      message: "OK",
      data: DOCTOR_LIST_ITEMS,
      meta: {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      },
      summary: {
        totalDoctors: 2,
        pendingApplications: 1,
        approvedDoctors: 1,
        rejectedApplications: 0,
        verifiedDoctors: 0,
        suspendedDoctors: 0,
      },
    });
  });

  it("renders DoctorManagement with separate Application, Verification & Account columns and dynamic nav badge", async () => {
    renderWithClient(
      <>
        <NavBadgeProbe />
        <DoctorManagement />
      </>
    );

    expect(
      (await screen.findAllByText("Dr. Nusrat Jahan")).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Pending Review").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Approved").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId("doctor-nav-badge")).toHaveTextContent("1");
  });

  it("previews valid PDF credentials safely and rejects unsafe MIME documents cleanly", async () => {
    const user = userEvent.setup();
    vi.mocked(adminDoctorsService.getDoctorDetails).mockResolvedValue(
      PENDING_DETAILS
    );

    vi.mocked(adminDoctorsService.fetchCredentialDocument)
      .mockResolvedValueOnce({
        blob: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
        mimeType: "application/pdf",
        filename: "bmdc-license.pdf",
      })
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 415,
          code: "UNSUPPORTED_DOCUMENT_TYPE",
          message:
            "This document format is not supported for secure credential preview (only PDF, JPEG, or PNG are allowed).",
        })
      );

    renderWithClient(<DoctorApplicationDetails doctorId="doc-pending-1" />);

    expect(
      await screen.findByText(/resubmitted application/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Medical License")).toBeInTheDocument();

    const previewButtons = screen.getAllByRole("button", { name: /preview/i });

    // Valid PDF preview opens iframe modal cleanly and revokes URL on close
    await user.click(previewButtons[0]);
    expect(
      await screen.findByTitle("Medical License")
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /close preview/i }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:caresync-preview");

    // Unsafe HTML/SVG document displays clear unsupported error without rendering iframe
    await user.click(previewButtons[1]);
    expect(
      await screen.findByText(
        /only PDF, JPEG, or PNG are allowed/i
      )
    ).toBeInTheDocument();
  });

  it("enforces mandatory checklist for approval and >= 10 char validation for rejection", async () => {
    const user = userEvent.setup();
    const qc = createTestClient();
    const invalidateSpy = vi.spyOn(qc, "invalidateQueries");

    let currentDetails: DoctorReviewDetails = structuredClone(PENDING_DETAILS);
    vi.mocked(adminDoctorsService.getDoctorDetails).mockImplementation(
      async () => structuredClone(currentDetails)
    );
    vi.mocked(adminDoctorsService.rejectDoctor).mockImplementationOnce(
      async (_doctorId, payload) => {
        currentDetails = {
          ...currentDetails,
          applicationStatus: "rejected",
          rejectionReason: payload.reason,
        };
        return structuredClone(currentDetails);
      }
    );
    vi.mocked(adminDoctorsService.approveDoctor).mockImplementationOnce(
      async () => {
        currentDetails = {
          ...currentDetails,
          applicationStatus: "approved",
          isVerified: false,
          rejectionReason: null,
        };
        return structuredClone(currentDetails);
      }
    );
    vi.mocked(adminDoctorsService.verifyDoctor).mockImplementationOnce(
      async (_doctorId, payload) => {
        currentDetails = {
          ...currentDetails,
          applicationStatus: "approved",
          isVerified: payload.isVerified,
        };
        return structuredClone(currentDetails);
      }
    );

    renderWithClient(<DoctorApplicationDetails doctorId="doc-pending-1" />, qc);

    await screen.findByText("Medical License");

    // 1. Rejection enforces 10-character minimum
    await user.click(
      screen.getByRole("button", { name: /reject application/i })
    );
    await user.type(
      screen.getByLabelText(/rejection feedback for applicant/i),
      "Too short"
    );
    await user.click(
      screen.getAllByRole("button", { name: /reject application/i }).slice(-1)[0]
    );
    expect(
      await screen.findByText(/at least 10 characters long/i)
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/rejection feedback for applicant/i));
    await user.type(
      screen.getByLabelText(/rejection feedback for applicant/i),
      "BMDC registration seal is unreadable in scan."
    );
    await user.click(
      screen.getAllByRole("button", { name: /reject application/i }).slice(-1)[0]
    );

    await waitFor(() => {
      expect(adminDoctorsService.rejectDoctor).toHaveBeenCalledWith(
        "doc-pending-1",
        { reason: "BMDC registration seal is unreadable in scan." }
      );
    });

    // 2. Approve requires checking all 3 mandatory checklist checkboxes
    await user.click(
      screen.getByRole("button", { name: /approve doctor application/i })
    );
    const approveSubmit = screen
      .getAllByRole("button", { name: /approve doctor application/i })
      .slice(-1)[0];
    expect(approveSubmit).toBeDisabled();

    const checkboxes = screen.getAllByRole("checkbox");
    for (const cb of checkboxes) {
      await user.click(cb);
    }
    expect(approveSubmit).toBeEnabled();
    await user.click(approveSubmit);

    await waitFor(() => {
      expect(adminDoctorsService.approveDoctor).toHaveBeenCalledWith(
        "doc-pending-1",
        { reviewedChecklist: true }
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: DOCTOR_QUERY_KEYS.all,
    });

    // 3. Now that applicationStatus === "approved", Grant Verification Badge is enabled
    await user.click(
      await screen.findByRole("button", { name: /grant verification badge/i })
    );
    await user.click(
      screen
        .getAllByRole("button", { name: /grant verification badge/i })
        .slice(-1)[0]
    );

    await waitFor(() => {
      expect(adminDoctorsService.verifyDoctor).toHaveBeenCalledWith(
        "doc-pending-1",
        { isVerified: true }
      );
    });
  });
});
