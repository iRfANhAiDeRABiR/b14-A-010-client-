import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { PatientAppointments } from "@/features/appointments/components/patient-appointments";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  hasActiveAppointmentFilters,
  parseAppointmentFiltersFromSearchParams,
  serializeAppointmentFiltersToQueryString,
} from "@/features/appointments/utils/appointment-filters.utils";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";

const mockReplace = vi.fn();
const mockPush = vi.fn();
let currentQueryString = "";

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
  usePathname: () => "/dashboard/patient/appointments",
  useSearchParams: () => new URLSearchParams(currentQueryString),
  useRouter: () => ({
    replace: mockReplace,
    push: mockPush,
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

vi.mock("@/features/appointments/services/appointment.service", () => ({
  appointmentService: {
    getPatientAppointments: vi.fn(),
    cancelAppointment: vi.fn(),
    getAppointmentMeeting: vi.fn(),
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

function makeRecord(overrides: Partial<AppointmentRecord> = {}): AppointmentRecord {
  const doctor = DEMO_CATALOG_DOCTORS[0];
  return {
    id: "apt-1",
    appointmentReference: "CS-APT-1001",
    slotId: "slot-1",
    doctor: {
      id: doctor.id,
      name: doctor.fullName,
      departmentName: doctor.department.name,
      profileImage: doctor.profileImage,
      isVerified: true,
      clinicId: doctor.clinic.id,
      clinicName: doctor.clinic.name,
      clinicCity: doctor.clinic.city,
      clinicAddress: `${doctor.clinic.name}, ${doctor.clinic.city}`,
    },
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    consultationProgress: "Pending",
    consultationMode: "Online",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-28T09:00:00+06:00",
    endAt: "2026-12-28T09:30:00+06:00",
    reservationExpiresAt: "2026-12-28T08:50:00+06:00",
    canCancel: true,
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

describe("Appointment Filter Utilities & Action Eligibility Matrix", () => {
  it("parses and serializes URL filter parameters cleanly", () => {
    const params = new URLSearchParams(
      "group=pending_payment&search=Ayesha&mode=Online&paymentStatus=Unpaid&sort=recent&page=2"
    );
    const parsed = parseAppointmentFiltersFromSearchParams(params);

    expect(parsed).toEqual({
      group: "pending_payment",
      search: "Ayesha",
      mode: "Online",
      paymentStatus: "Unpaid",
      sort: "recent",
      page: 2,
      limit: 10,
    });
    expect(hasActiveAppointmentFilters(parsed)).toBe(true);

    const qs = serializeAppointmentFiltersToQueryString(parsed);
    expect(qs).toContain("group=pending_payment");
    expect(qs).toContain("search=Ayesha");
    expect(qs).toContain("page=2");
  });

  it("enforces centralized action rules across reservation states", () => {
    const nowMs = Date.parse("2026-12-25T10:00:00Z");

    const activePending = makeRecord({
      reservationExpiresAt: "2026-12-25T10:10:00Z",
      serverTime: "2026-12-25T10:00:00Z",
    });
    expect(getAppointmentActions(activePending, { nowMs })).toMatchObject({
      isExpiredPending: false,
      canCompletePayment: true,
      canCancel: true,
      canJoinConsultation: false,
    });

    const expiredPending = makeRecord({
      reservationExpiresAt: "2026-12-25T09:55:00Z",
      serverTime: "2026-12-25T10:00:00Z",
    });
    expect(getAppointmentActions(expiredPending, { nowMs })).toMatchObject({
      isExpiredPending: true,
      canCompletePayment: false,
      canCancel: false,
      canBookAgain: true,
    });

    const confirmedOnline = makeRecord({
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      canCancel: false,
      canJoin: true,
    });
    expect(getAppointmentActions(confirmedOnline, { nowMs })).toMatchObject({
      canCancel: false,
      canJoinConsultation: true,
    });

    const completedUnreviewed = makeRecord({
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      consultationProgress: "Completed",
      hasPrescription: true,
      hasReview: false,
      canReview: true,
    });
    expect(getAppointmentActions(completedUnreviewed, { nowMs })).toMatchObject({
      canViewPrescription: true,
      canLeaveReview: true,
      canBookAgain: true,
    });
  });
});

describe("PatientAppointments Workspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentQueryString = "";
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("renders server appointments, supports cancelling pending appointment, and syncs tab filters to URL", async () => {
    const user = userEvent.setup();
    const pendingItem = makeRecord({
      id: "apt-cancel-row",
      appointmentReference: "CS-APT-7711",
      reservationExpiresAt: new Date(Date.now() + 12 * 60 * 1000).toISOString(),
    });

    vi.mocked(appointmentService.getPatientAppointments).mockResolvedValue({
      success: true,
      message: "Loaded",
      data: [pendingItem],
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
      counts: {
        all: 1,
        upcoming: 1,
        pending_payment: 1,
        completed: 0,
        cancelled: 0,
      },
    });

    vi.mocked(appointmentService.cancelAppointment).mockResolvedValueOnce({
      ...pendingItem,
      appointmentStatus: "Cancelled",
      canCancel: false,
    });

    renderWithProviders(<PatientAppointments />);

    expect(
      (await screen.findAllByText("CS-APT-7711")).length
    ).toBeGreaterThanOrEqual(1);

    // Switch tab -> updates URL query params cleanly
    const completedTab = screen.getByRole("tab", { name: /completed/i });
    await user.click(completedTab);
    expect(mockReplace).toHaveBeenCalledWith(
      "/dashboard/patient/appointments?group=completed",
      { scroll: false }
    );

    // Cancel pending appointment via confirmation dialog
    const cancelBtn = screen.getAllByRole("button", { name: /^cancel$/i })[0];
    await user.click(cancelBtn);

    const confirmBtn = await screen.findByRole("button", {
      name: /cancel appointment/i,
    });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(appointmentService.cancelAppointment).toHaveBeenCalledWith(
        "apt-cancel-row"
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Your appointment has been cancelled.",
        expect.any(Object)
      );
    });
  });

  it("displays empty state and resets filters when URL filters yield zero matches", async () => {
    const user = userEvent.setup();
    currentQueryString = "group=completed&search=Unknown";

    vi.mocked(appointmentService.getPatientAppointments).mockResolvedValueOnce({
      success: true,
      message: "Loaded",
      data: [],
      meta: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
      counts: {
        all: 2,
        upcoming: 1,
        pending_payment: 0,
        completed: 1,
        cancelled: 0,
      },
    });

    renderWithProviders(<PatientAppointments />);

    expect(
      await screen.findByRole("heading", {
        name: /no appointments match your filters/i,
      })
    ).toBeInTheDocument();

    const resetBtns = screen.getAllByRole("button", { name: /reset filters/i });
    await user.click(resetBtns[0]);
    expect(mockReplace).toHaveBeenCalledWith(
      "/dashboard/patient/appointments",
      { scroll: false }
    );
  });
});
