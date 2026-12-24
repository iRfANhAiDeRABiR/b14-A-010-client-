import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { ConsultationWorkspace } from "@/features/consultations/components/consultation-workspace";
import { PatientQueue } from "@/features/consultations/components/patient-queue";
import { consultationService } from "@/features/consultations/services/consultation.service";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { operatorService } from "@/features/operator/services/operator.service";
import { prescriptionService } from "@/features/prescriptions/services/prescription.service";
import { ApiClientError } from "@/lib/api";

const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams("date=2026-12-28");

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
  usePathname: () => "/dashboard/operator/queue",
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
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

vi.mock("@/features/operator/services/operator.service", () => ({
  operatorService: {
    getOperatorProfile: vi.fn(),
    submitApplication: vi.fn(),
    uploadVerificationDocument: vi.fn(),
  },
}));

vi.mock("@/features/consultations/services/consultation.service", () => ({
  consultationService: {
    getQueueAppointments: vi.fn(),
    getQueueSummary: vi.fn(),
    getConsultationDetails: vi.fn(),
    updateAttendance: vi.fn(),
    updateProgress: vi.fn(),
    getConsultationMeeting: vi.fn(),
  },
}));

vi.mock("@/features/prescriptions/services/prescription.service", () => ({
  prescriptionService: {
    getPrescription: vi.fn(),
    saveDraft: vi.fn(),
    issuePrescription: vi.fn(),
    downloadPrescriptionPdf: vi.fn(),
    getConsultationNotes: vi.fn(),
    downloadConsultationNote: vi.fn(),
  },
  triggerAuthenticatedBlobDownload: vi.fn(),
}));

const OPERATOR_USER: AuthUser = {
  id: "doc-op-1",
  name: "Dr. Ayesha Rahman",
  email: "doctor@caresync.test",
  role: "operator",
  profileImage: null,
  accountStatus: "active",
};

const APPROVED_PROFILE = {
  id: "doc-op-1",
  applicationStatus: "approved" as const,
  isVerified: true,
  canManageSlots: true,
  rejectionReason: null,
  professionalTitle: "Senior Consultant Cardiologist",
  departmentId: "cardiology",
  departmentName: "Cardiology",
  specialization: "Cardiology",
  experience: 12,
  registrationNumber: "BMDC-SYN-1001",
  biography: "Verified specialist.",
  medicalConditions: [],
  qualifications: [{ degree: "MBBS", institution: "DMC", year: 2012 }],
  clinicName: "Square Hospitals Ltd.",
  city: "Dhaka",
  consultationFee: 1500,
  consultationModes: ["Online", "In-Person"] as ("Online" | "In-Person")[],
  documents: [],
};

function makeConsultationDetail(
  overrides: Partial<OperatorConsultationDetail> = {}
): OperatorConsultationDetail {
  return {
    id: "apt-101",
    appointmentReference: "CS-Q-5001",
    slotId: "slot-101",
    version: 1,
    doctor: {
      id: "doc-op-1",
      name: "Dr. Ayesha Rahman",
      professionalTitle: "Senior Consultant Cardiologist",
      qualifications: ["MBBS", "FCPS"],
      registrationNumber: "BMDC-SYN-1001",
      departmentName: "Cardiology",
      clinicName: "Square Hospitals Ltd.",
      clinicCity: "Dhaka",
    },
    patient: {
      id: "pat-101",
      name: "Nusrat Jahan",
      patientReference: "PT-5001",
      profileImage: null,
    },
    consultationMode: "Online",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-28T09:00:00+06:00",
    endAt: "2026-12-28T09:30:00+06:00",
    appointmentStatus: "Confirmed",
    paymentStatus: "Paid",
    consultationProgress: "Pending",
    attendance: "Not Marked",
    symptoms:
      "Synthetic intake note: recurring checkup discussion.\nবাংলা নোট পরীক্ষা।",
    symptomsSubmittedAt: "2026-12-27T18:00:00Z",
    medicalHistory: "Synthetic medical history placeholder text.",
    previousVisits: [
      {
        id: "prev-1",
        appointmentReference: "CS-OLD-11",
        visitedAt: "2026-11-12",
        consultationMode: "In-Person",
        summary: "Prior synthetic routine visit summary.",
        doctorName: "Dr. Ayesha Rahman",
        sourceLabel: "CareSync Clinic",
      },
    ],
    hasPrescription: false,
    hasConsultationNotes: false,
    clinicalNotes: null,
    createdAt: "2026-12-27T10:00:00Z",
    paidAt: "2026-12-27T10:05:00Z",
    confirmedAt: "2026-12-27T10:05:00Z",
    ...overrides,
  };
}

function renderWithProviders(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("Operator Patient Queue, Attendance, Progress & Access Protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams("date=2026-12-28");
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValue(
      APPROVED_PROFILE
    );
  });

  it("Journey 01 & Privacy: renders queue stats/list, searches without putting patient name in URL, and shows empty state", async () => {
    const user = userEvent.setup();

    vi.mocked(consultationService.getQueueSummary).mockResolvedValue({
      date: "2026-12-28",
      scheduledCount: 6,
      presentCount: 3,
      inProgressCount: 1,
      completedCount: 2,
      waitingCount: 1,
      remainingCount: 4,
    });

    vi.mocked(consultationService.getQueueAppointments)
      .mockResolvedValueOnce({
        success: true,
        message: "OK",
        data: [
          {
            id: "apt-101",
            appointmentReference: "CS-Q-5001",
            patient: { id: "pat-101", name: "Nusrat Jahan", profileImage: null },
            consultationMode: "Online",
            startAt: "2026-12-28T09:00:00+06:00",
            endAt: "2026-12-28T09:30:00+06:00",
            appointmentStatus: "Confirmed",
            paymentStatus: "Paid",
            consultationProgress: "Pending",
            attendance: "Not Marked",
          },
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        message: "OK",
        data: [],
        meta: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      });

    renderWithProviders(<PatientQueue />);

    expect(
      await screen.findByRole("heading", { name: /my patients queue/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("6")).toBeInTheDocument();
    expect(screen.getAllByText("Nusrat Jahan").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("CS-Q-5001").length).toBeGreaterThanOrEqual(1);

    // Search sensitive patient name — MUST NOT push patient name to router URL
    const searchInput = screen.getByPlaceholderText(
      /search patient name or reference/i
    );
    await user.type(searchInput, "Unknown Patient{enter}");

    await waitFor(() => {
      expect(consultationService.getQueueAppointments).toHaveBeenLastCalledWith(
        expect.objectContaining({
          date: "2026-12-28",
          search: "Unknown Patient",
          page: 1,
        }),
        expect.any(AbortSignal)
      );
    });

    expect(mockPush).not.toHaveBeenCalledWith(
      expect.stringContaining("Unknown Patient"),
      expect.anything()
    );
    expect(
      await screen.findByText(/no matching patients found/i)
    ).toBeInTheDocument();
  });

  it("Journeys 02, 03, 06 & 09: marks attendance, starts Online consultation, opens verified HTTPS meeting, and completes", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    const initial = makeConsultationDetail();
    const afterPresent = makeConsultationDetail({
      attendance: "Present",
      version: 2,
    });
    const afterStart = makeConsultationDetail({
      attendance: "Present",
      consultationProgress: "In-Progress",
      startedAt: "2026-12-28T09:05:00+06:00",
      version: 3,
    });
    const afterComplete = makeConsultationDetail({
      attendance: "Present",
      appointmentStatus: "Completed",
      consultationProgress: "Completed",
      startedAt: "2026-12-28T09:05:00+06:00",
      completedAt: "2026-12-28T09:20:00+06:00",
      version: 4,
    });

    let currentServerDetail = initial;
    vi.mocked(consultationService.getConsultationDetails).mockImplementation(
      async () => currentServerDetail
    );
    vi.mocked(consultationService.updateAttendance).mockImplementationOnce(
      async () => {
        currentServerDetail = afterPresent;
        return afterPresent;
      }
    );
    vi.mocked(consultationService.getConsultationMeeting).mockResolvedValueOnce(
      {
        available: true,
        status: "available",
        meetingUrl: "https://meet.caresync.example/session/CS-Q-5001",
        providerName: "CareSync Telehealth",
      }
    );
    vi.mocked(consultationService.updateProgress)
      .mockImplementationOnce(async () => {
        currentServerDetail = afterStart;
        return afterStart;
      })
      .mockImplementationOnce(async () => {
        currentServerDetail = afterComplete;
        return afterComplete;
      });

    vi.mocked(prescriptionService.getPrescription).mockResolvedValue(
      null as never
    );

    renderWithProviders(<ConsultationWorkspace appointmentId="apt-101" />);

    expect(
      await screen.findByRole("heading", { name: "Nusrat Jahan", level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText(/বাংলা নোট পরীক্ষা/)).toBeInTheDocument();
    expect(
      screen.getByText("Synthetic medical history placeholder text.")
    ).toBeInTheDocument();

    // Mark Present
    await user.click(
      screen.getByRole("button", { name: /mark patient as present/i })
    );
    await waitFor(() => {
      expect(consultationService.updateAttendance).toHaveBeenCalledWith(
        "apt-101",
        { attendance: "Present", version: 1 }
      );
    });

    // Online Consultation HTTPS room launch
    await user.click(screen.getByRole("button", { name: /join meeting/i }));
    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        "https://meet.caresync.example/session/CS-Q-5001",
        "_blank",
        "noopener,noreferrer"
      );
    });
    openSpy.mockRestore();

    // Start Consultation (Pending -> In-Progress)
    await user.click(
      screen.getByRole("button", { name: /start this consultation/i })
    );
    const confirmStartBtn = await screen.findByRole("button", {
      name: /^start consultation$/i,
    });
    await user.click(confirmStartBtn);

    await waitFor(() => {
      expect(consultationService.updateProgress).toHaveBeenCalledWith(
        "apt-101",
        { consultationProgress: "In-Progress", version: 2 }
      );
    });

    // Complete Consultation (In-Progress -> Completed)
    const completeTrigger = await screen.findByRole("button", {
      name: /complete consultation/i,
    });
    await user.click(completeTrigger);

    expect(
      await screen.findByText(/complete this consultation\?/i)
    ).toBeInTheDocument();

    const confirmCompleteBtns = screen.getAllByRole("button", {
      name: /complete consultation/i,
    });
    await user.click(confirmCompleteBtns[confirmCompleteBtns.length - 1]);

    await waitFor(() => {
      expect(consultationService.updateProgress).toHaveBeenLastCalledWith(
        "apt-101",
        { consultationProgress: "Completed", version: 3 }
      );
    });

    expect(
      await screen.findByText(/this consultation has been completed/i)
    ).toBeInTheDocument();
  });

  it("Journey 10: rejects unauthorized operator consultation access (403) without exposing patient details", async () => {
    vi.mocked(
      consultationService.getConsultationDetails
    ).mockRejectedValueOnce(
      new ApiClientError({
        status: 403,
        code: "FORBIDDEN",
        message: "You do not have permission to access this consultation record.",
      })
    );

    renderWithProviders(<ConsultationWorkspace appointmentId="apt-other-doc" />);

    expect(
      await screen.findByRole("heading", { name: /access denied/i })
    ).toBeInTheDocument();
    expect(screen.queryByText("Nusrat Jahan")).not.toBeInTheDocument();
  });
});
