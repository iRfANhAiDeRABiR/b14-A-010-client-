import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { isSafeMeetingUrl } from "@/features/appointments/utils/appointment-filters.utils";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { PatientDashboard } from "@/features/patient/components/patient-dashboard";
import { patientService } from "@/features/patient/services/patient.service";
import { paymentService } from "@/features/payments/services/payment.service";
import { savedDoctorService } from "@/features/saved-specialists/services/saved-doctor.service";
import { ApiClientError } from "@/lib/api";

const mockPush = vi.fn();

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
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/patient/services/patient.service", () => ({
  patientService: {
    getPatientAnalytics: vi.fn(),
  },
}));

vi.mock("@/features/saved-specialists/services/saved-doctor.service", () => ({
  savedDoctorService: {
    getSavedSpecialists: vi.fn(),
    saveSpecialist: vi.fn(),
    removeSavedSpecialist: vi.fn(),
  },
}));

vi.mock("@/features/appointments/services/appointment.service", () => ({
  appointmentService: {
    getPatientAppointments: vi.fn(),
    getAppointmentById: vi.fn(),
    cancelAppointment: vi.fn(),
    getAppointmentMeeting: vi.fn(),
  },
}));

vi.mock("@/features/payments/services/payment.service", () => ({
  paymentService: {
    getPaymentSummary: vi.fn(),
    getPaymentHistory: vi.fn(),
    downloadPaymentReceipt: vi.fn(),
  },
}));

function makePatient(): AuthUser {
  return {
    id: "patient-1",
    name: "Nusrat Jahan",
    email: "nusrat@caresync.health",
    role: "patient",
    profileImage: null,
    accountStatus: "active",
  };
}

function makeAppointment(
  overrides: Partial<AppointmentRecord> = {}
): AppointmentRecord {
  const doctor = DEMO_CATALOG_DOCTORS[0];
  return {
    id: "apt-online-1",
    appointmentReference: "CS-APT-5001",
    slotId: "slot-5001",
    doctor: {
      id: doctor.id,
      name: doctor.fullName,
      departmentName: doctor.department.name,
      profileImage: doctor.profileImage,
      qualifications: doctor.qualifications,
      isVerified: true,
      clinicId: doctor.clinic.id,
      clinicName: doctor.clinic.name,
      clinicCity: doctor.clinic.city,
    },
    appointmentStatus: "Confirmed",
    paymentStatus: "Paid",
    consultationProgress: "Pending",
    consultationMode: "Online",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-27T10:00:00+06:00",
    endAt: "2026-12-27T10:30:00+06:00",
    canJoin: true,
    canCancel: false,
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

describe("PatientDashboard Overview & Meeting Verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
    vi.mocked(savedDoctorService.getSavedSpecialists).mockResolvedValue([
      { ...DEMO_CATALOG_DOCTORS[1], savedAt: "2026-12-20T00:00:00Z" },
    ]);
    vi.mocked(paymentService.getPaymentSummary).mockResolvedValue({
      totalPaidAmount: 4500,
      paidTransactionCount: 3,
      pendingPaymentCount: 1,
      currentMonthPaidAmount: 1500,
      currency: "BDT",
    });
    vi.mocked(paymentService.getPaymentHistory).mockResolvedValue({
      success: true,
      message: "Loaded",
      data: [
        {
          id: "pay-recent-1",
          transactionId: "CS-SSL-5501",
          appointmentId: "apt-online-1",
          appointmentReference: "CS-APT-5001",
          doctor: {
            id: DEMO_CATALOG_DOCTORS[0].id,
            name: DEMO_CATALOG_DOCTORS[0].fullName,
            department: DEMO_CATALOG_DOCTORS[0].department.name,
          },
          appointmentStatus: "Confirmed",
          paymentStatus: "Paid",
          gatewayStatus: "SUCCESS",
          amount: 1500,
          currency: "BDT",
          paidAt: "2026-12-24T10:00:00Z",
          createdAt: "2026-12-24T09:58:00Z",
          receiptAvailable: true,
          canRetry: false,
        },
      ],
      meta: {
        page: 1,
        limit: 3,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  });

  it("renders analytics metrics, pending payment notice, next appointment, and opens verified HTTPS meeting link", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    const confirmedOnline = makeAppointment();
    const pendingUnpaid = makeAppointment({
      id: "apt-pending-2",
      appointmentReference: "CS-APT-5002",
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      consultationMode: "In-Person",
      canJoin: false,
      canCancel: true,
      reservationExpiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });

    vi.mocked(patientService.getPatientAnalytics).mockResolvedValueOnce({
      upcomingAppointments: 2,
      completedAppointments: 3,
      totalPaidAmount: 4500,
      savedSpecialists: 1,
      pendingPayments: 1,
      nextAppointment: confirmedOnline,
      upcomingList: [confirmedOnline, pendingUnpaid],
      recentAppointments: [],
    });

    vi.mocked(appointmentService.getAppointmentMeeting).mockResolvedValueOnce({
      available: true,
      status: "available",
      meetingUrl: "https://meet.caresync.example/room/cs-apt-5001",
      providerName: "CareSync Telehealth",
    });

    renderWithProviders(<PatientDashboard />);

    expect(
      await screen.findByRole("heading", {
        name: /^(good (morning|afternoon|evening)|welcome back), nusrat/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText(/you have 1 pending reservation awaiting payment/i)).toBeInTheDocument();
    expect(screen.getByText(/CS-APT-5001/)).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(await screen.findByText("CS-SSL-5501")).toBeInTheDocument();

    const joinButtons = screen.getAllByRole("button", {
      name: /join( consultation)?/i,
    });
    await user.click(joinButtons[0]);

    await waitFor(() => {
      expect(appointmentService.getAppointmentMeeting).toHaveBeenCalledWith(
        "apt-online-1"
      );
      expect(openSpy).toHaveBeenCalledWith(
        "https://meet.caresync.example/room/cs-apt-5001",
        "_blank",
        "noopener,noreferrer"
      );
    });

    openSpy.mockRestore();
  });

  it("handles appointment cancellation from UpcomingAppointments and reconciles 409 conflict cleanly", async () => {
    const user = userEvent.setup();
    const pendingReservation = makeAppointment({
      id: "apt-cancel-1",
      appointmentReference: "CS-APT-5099",
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      canJoin: false,
      canCancel: true,
      reservationExpiresAt: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
    });

    vi.mocked(patientService.getPatientAnalytics).mockResolvedValue({
      upcomingAppointments: 1,
      completedAppointments: 0,
      totalPaidAmount: 0,
      savedSpecialists: 1,
      pendingPayments: 1,
      nextAppointment: pendingReservation,
      upcomingList: [pendingReservation],
      recentAppointments: [],
    });

    vi.mocked(appointmentService.cancelAppointment).mockRejectedValueOnce(
      new ApiClientError({
        status: 409,
        code: "STATUS_CONFLICT",
        message: "Already paid and confirmed",
      })
    );

    renderWithProviders(<PatientDashboard />);

    const cancelButton = await screen.findByRole("button", { name: /^cancel$/i });
    await user.click(cancelButton);

    const confirmButton = await screen.findByRole("button", {
      name: /cancel appointment/i,
    });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(appointmentService.cancelAppointment).toHaveBeenCalledWith(
        "apt-cancel-1"
      );
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringMatching(/can no longer be cancelled/i),
        expect.any(Object)
      );
    });
  });

  it("rejects unsafe meeting protocols before opening external room tabs", () => {
    expect(isSafeMeetingUrl("https://meet.caresync.health/room/123")).toBe(true);
    expect(isSafeMeetingUrl("http://meet.caresync.health/room/123")).toBe(false);
    expect(isSafeMeetingUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeMeetingUrl("https://user:pass@meet.caresync.health/room")).toBe(
      false
    );
  });
});
