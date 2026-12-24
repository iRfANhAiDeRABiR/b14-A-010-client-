import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";
import { DEMO_CLINICS } from "@/features/clinics/fixtures/demo-clinics";
import { clinicService } from "@/features/clinics/services/clinic.service";
import { DEMO_DEPARTMENTS } from "@/features/departments/fixtures/demo-departments";
import { departmentService } from "@/features/departments/services/department.service";
import { ProfessionalProfile } from "@/features/operator/components/professional-profile";
import { validateVerificationDocumentFile } from "@/features/operator/schemas/operator.schema";
import { operatorService } from "@/features/operator/services/operator.service";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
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

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/departments/services/department.service", () => ({
  departmentService: {
    getDepartments: vi.fn(),
  },
}));

vi.mock("@/features/clinics/services/clinic.service", () => ({
  clinicService: {
    getClinics: vi.fn(),
  },
}));

vi.mock("@/features/operator/services/operator.service", () => ({
  operatorService: {
    getOperatorProfile: vi.fn(),
    submitApplication: vi.fn(),
    uploadVerificationDocument: vi.fn(),
  },
}));

const OPERATOR_USER: AuthUser = {
  id: "op-user-1",
  name: "Dr. Mahmudul Hasan",
  email: "mahmudul@caresync.test",
  profileImage: null,
  role: "operator",
  accountStatus: "active",
};

const SUBMITTED_PROFILE: OperatorProfileRecord = {
  id: "op-profile-1",
  applicationStatus: "pending",
  isVerified: false,
  rejectionReason: null,
  submittedAt: "2026-03-14T10:00:00.000Z",
  professionalTitle: "Senior Consultant",
  departmentId: DEMO_DEPARTMENTS[0].id,
  departmentName: DEMO_DEPARTMENTS[0].name,
  specialization: "Interventional Cardiology",
  experience: 12,
  registrationNumber: "BMDC-A-54821",
  biography:
    "Senior interventional cardiologist with over 12 years of experience in Dhaka hospitals.",
  medicalConditions: ["Hypertension", "Arrhythmia"],
  qualifications: [
    {
      degree: "MBBS",
      specialization: "",
      institution: "Dhaka Medical College",
      year: 2012,
    },
  ],
  clinicId: DEMO_CLINICS[0].id,
  clinicName: DEMO_CLINICS[0].name,
  clinicAddress: DEMO_CLINICS[0].address,
  city: "Dhaka",
  consultationFee: 1500,
  consultationModes: ["In-Person", "Online"],
  documents: [
    {
      id: "doc-bmdc-1",
      category: "medical_license",
      fileName: "bmdc-license.pdf",
      fileSize: 245000,
      mimeType: "application/pdf",
    },
  ],
};

function createTestClient(user: AuthUser = OPERATOR_USER) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  client.setQueryData(AUTH_QUERY_KEY, user);
  return client;
}

describe("Verification Document File Validation (Non-ImgBB Protected Credentials)", () => {
  it("accepts PDF/JPEG/PNG up to 10MB and rejects unsupported formats or oversized files", () => {
    expect(
      validateVerificationDocumentFile(
        new File(["pdf-bytes"], "bmdc-license.pdf", {
          type: "application/pdf",
        })
      ).valid
    ).toBe(true);

    expect(
      validateVerificationDocumentFile(
        new File(["jpg-bytes"], "certificate.jpg", { type: "image/jpeg" })
      ).valid
    ).toBe(true);

    expect(
      validateVerificationDocumentFile(
        new File(["docx"], "notes.docx", {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        })
      ).valid
    ).toBe(false);

    expect(
      validateVerificationDocumentFile(
        new File([new Uint8Array(11 * 1024 * 1024)], "huge.pdf", {
          type: "application/pdf",
        })
      ).valid
    ).toBe(false);
  });
});

describe("Doctor / Operator 5-Step Onboarding & Status Lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(departmentService.getDepartments).mockResolvedValue([]);
    vi.mocked(clinicService.getClinics).mockResolvedValue({
      success: true,
      message: "OK",
      data: [...DEMO_CLINICS],
      meta: {
        page: 1,
        limit: 24,
        total: DEMO_CLINICS.length,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  });

  it("completes all 5 onboarding steps with validation, repeatable qualifications, protected upload, and review submission", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    // 404 from GET /api/operator/profile signals initial Not Submitted state
    vi.mocked(operatorService.getOperatorProfile).mockRejectedValueOnce(
      new ApiClientError({ status: 404, message: "Not found" })
    );
    vi.mocked(operatorService.uploadVerificationDocument).mockResolvedValueOnce(
      SUBMITTED_PROFILE.documents[0]
    );
    vi.mocked(operatorService.submitApplication).mockResolvedValueOnce(
      SUBMITTED_PROFILE
    );

    render(
      <QueryClientProvider client={queryClient}>
        <ProfessionalProfile />
      </QueryClientProvider>
    );

    // Step 1 renders and blocks advancing when required fields are empty
    expect(
      await screen.findByText(/step 1: professional information/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(
      await screen.findByText(/professional title is required/i)
    ).toBeInTheDocument();

    // Fill Step 1
    await user.type(
      screen.getByLabelText(/professional title/i),
      "Senior Consultant"
    );
    await user.type(
      screen.getByLabelText(/medical department/i),
      "dept-cardiology"
    );
    await user.type(
      screen.getByLabelText(/primary specialization/i),
      "Interventional Cardiology"
    );
    const expInput = screen.getByLabelText(/years of experience/i);
    await user.clear(expInput);
    await user.type(expInput, "12");
    await user.type(
      screen.getByLabelText(/medical registration number/i),
      "BMDC-A-54821"
    );
    await user.type(
      screen.getByLabelText(/professional biography/i),
      "Senior interventional cardiologist with over 12 years of experience in Dhaka hospitals."
    );

    await user.click(screen.getByRole("button", { name: /continue/i }));

    // Step 2: Qualifications (add a second entry, then remove it)
    expect(
      await screen.findByText(/step 2: education & qualifications/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/degree name/i), "MBBS");
    await user.type(
      screen.getByLabelText(/institution \/ university/i),
      "Dhaka Medical College"
    );
    const yearInput = screen.getByLabelText(/completion year/i);
    await user.clear(yearInput);
    await user.type(yearInput, "2012");

    await user.click(screen.getByRole("button", { name: /add qualification/i }));
    expect(screen.getByText("Qualification #2")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /remove qualification 2/i })
    );
    expect(screen.queryByText("Qualification #2")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue/i }));

    // Step 3: Clinic & Fees
    expect(
      await screen.findByText(/step 3: clinic & consultation information/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/practice city/i), "Dhaka");
    const feeInput = screen.getByLabelText(/consultation fee/i);
    await user.clear(feeInput);
    await user.type(feeInput, "1500");

    await user.click(screen.getByRole("button", { name: /continue/i }));

    // Step 4: Protected Credentials Upload (never ImgBB)
    expect(
      await screen.findByText(/step 4: medical verification credentials/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/protected credential storage/i)).toBeInTheDocument();

    const docInput = screen.getByLabelText(/upload medical verification document/i);
    const licenseFile = new File(["pdf-binary"], "bmdc-license.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(docInput, { target: { files: [licenseFile] } });

    expect(await screen.findByText("bmdc-license.pdf")).toBeInTheDocument();
    expect(operatorService.uploadVerificationDocument).toHaveBeenCalledWith(
      { file: licenseFile, category: "medical_license" },
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    await user.click(screen.getByRole("button", { name: /continue/i }));

    // Step 5: Review & Submit
    expect(
      await screen.findByText(/step 5: review & submit application/i)
    ).toBeInTheDocument();
    expect(screen.getByText("BMDC-A-54821")).toBeInTheDocument();

    // Must check accuracy confirmation checkbox before submitting
    await user.click(screen.getByRole("button", { name: /submit application/i }));
    expect(
      await screen.findByText(/please confirm the accuracy/i)
    ).toBeInTheDocument();
    expect(operatorService.submitApplication).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole("checkbox", {
        name: /i confirm that the information and documents provided are accurate/i,
      })
    );
    await user.click(screen.getByRole("button", { name: /submit application/i }));

    await waitFor(() => {
      expect(operatorService.submitApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          professionalTitle: "Senior Consultant",
          registrationNumber: "BMDC-A-54821",
          city: "Dhaka",
          consultationFee: 1500,
          documentIds: ["doc-bmdc-1"],
        })
      );
    });

    // Transitions cleanly to Pending status display
    expect(
      await screen.findByText(/application under administrator review/i)
    ).toBeInTheDocument();
  }, 15000);

  it("displays Rejected status with administrator reason and opens prefilled resubmission wizard on click", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce({
      ...SUBMITTED_PROFILE,
      applicationStatus: "rejected",
      isVerified: false,
      rejectionReason: "BMDC certificate scan is blurry. Please upload a clearer PDF.",
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ProfessionalProfile />
      </QueryClientProvider>
    );

    expect(
      await screen.findByText(/verification requires updates/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/bmdc certificate scan is blurry/i)
    ).toBeInTheDocument();

    // Click Edit & Resubmit -> opens prefilled wizard
    await user.click(screen.getByRole("button", { name: /edit & resubmit/i }));
    expect(
      await screen.findByText(/step 1: professional information/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/professional title/i)).toHaveValue(
      "Senior Consultant"
    );
  });

  it("displays Verified badge ONLY when backend returns isVerified === true, and restricts suspended accounts", async () => {
    const verifiedClient = createTestClient();
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce({
      ...SUBMITTED_PROFILE,
      applicationStatus: "approved",
      isVerified: true,
    });

    const { unmount } = render(
      <QueryClientProvider client={verifiedClient}>
        <ProfessionalProfile />
      </QueryClientProvider>
    );

    expect(
      await screen.findByText(/verified medical specialist/i)
    ).toBeInTheDocument();
    unmount();

    // Suspended account restricts submission and shows support link
    const suspendedUser: AuthUser = {
      ...OPERATOR_USER,
      accountStatus: "suspended",
    };
    mockAuthState.current = {
      user: suspendedUser,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(operatorService.getOperatorProfile).mockRejectedValueOnce(
      new ApiClientError({ status: 404, message: "Not found" })
    );

    render(
      <QueryClientProvider client={createTestClient(suspendedUser)}>
        <ProfessionalProfile />
      </QueryClientProvider>
    );

    expect(await screen.findByText(/account restricted/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/step 1: professional information/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /contact support/i })
    ).toBeInTheDocument();
  });
});
