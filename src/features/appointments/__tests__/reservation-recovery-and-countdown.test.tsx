import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BookingRecoveryView } from "@/features/appointments/components/booking-recovery-view";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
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

vi.mock("@/features/appointments/services/appointment.service", () => ({
  appointmentService: {
    createAppointment: vi.fn(),
    getAppointmentById: vi.fn(),
    cancelAppointment: vi.fn(),
  },
}));

const PATIENT_USER: AuthUser = {
  id: "patient-owner-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  profileImage: null,
  role: "patient",
  accountStatus: "active",
};

function createPendingAppointment(
  overrides?: Partial<AppointmentRecord>
): AppointmentRecord {
  const now = Date.now();
  return {
    id: "apt-recover-1",
    appointmentReference: "CS-APT-552100",
    slotId: "slot-10am",
    doctor: {
      id: "doc-1",
      name: "Dr. Ayesha Rahman",
      departmentName: "Cardiology",
      clinicName: "Square Hospitals Ltd.",
      clinicCity: "Dhaka",
    },
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    consultationProgress: "Pending",
    consultationMode: "Online",
    consultationFee: 1200,
    currency: "BDT",
    startAt: "2026-12-27T10:00:00+06:00",
    endAt: "2026-12-27T10:30:00+06:00",
    reservationExpiresAt: new Date(now + 8 * 60 * 1000).toISOString(),
    serverTime: new Date(now).toISOString(),
    ...overrides,
  };
}

function renderWithClient(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe("Reservation Recovery, Countdown Expiry, Cancellation & Delayed Payment Reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: PATIENT_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("restores existing pending reservation cleanly on refresh without creating a duplicate and supports Pending cancellation (Scenario 04 & 05)", async () => {
    const user = userEvent.setup();
    const pending = createPendingAppointment();
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      pending
    );
    vi.mocked(appointmentService.cancelAppointment).mockResolvedValueOnce({
      ...pending,
      appointmentStatus: "Cancelled",
      cancelledAt: new Date().toISOString(),
    });

    renderWithClient(<BookingRecoveryView appointmentId={pending.id} />);

    expect(
      await screen.findByRole("heading", { name: /appointment reserved/i })
    ).toBeInTheDocument();
    expect(screen.getByText("CS-APT-552100")).toBeInTheDocument();
    expect(screen.getByText("Unpaid")).toBeInTheDocument();
    expect(appointmentService.createAppointment).not.toHaveBeenCalled();

    // Connected Step 11 checkout action points directly to /checkout/[appointmentId]
    expect(
      screen.getByRole("link", { name: /proceed to payment/i })
    ).toHaveAttribute("href", `/checkout/${pending.id}`);

    // Scenario 04: Cancel pending reservation via ConfirmDialog
    await user.click(
      screen.getByRole("button", { name: /^cancel reservation$/i })
    );
    expect(
      await screen.findByText(/cancel this reservation\?/i)
    ).toBeInTheDocument();

    const cancelConfirmButtons = screen.getAllByRole("button", {
      name: /^cancel reservation$/i,
    });
    await user.click(cancelConfirmButtons[cancelConfirmButtons.length - 1]);

    await waitFor(() => {
      expect(appointmentService.cancelAppointment).toHaveBeenCalledWith(
        pending.id
      );
    });

    // Transitions cleanly to Cancelled, stops countdown, hides payment action
    expect(
      await screen.findByRole("heading", { name: /reservation cancelled/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /proceed to payment/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /book another time/i })
    ).toHaveAttribute("href", "/book/doc-1");
  });

  it("displays Expired Reservation state when server hold timestamp has already passed and disables payment (Scenario 03)", async () => {
    const expired = createPendingAppointment({
      reservationExpiresAt: new Date(Date.now() - 60_000).toISOString(),
      serverTime: new Date().toISOString(),
    });
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      expired
    );

    renderWithClient(<BookingRecoveryView appointmentId={expired.id} />);

    expect(
      await screen.findByText(/your reservation has expired/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /proceed to payment/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /choose another appointment time/i })
    ).toHaveAttribute("href", "/book/doc-1");
  });

  it("displays Confirmed & Paid status when payment was verified after expiry timestamp (Scenario 07)", async () => {
    const confirmedPaid = createPendingAppointment({
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      consultationProgress: "Pending",
      reservationExpiresAt: new Date(Date.now() - 60_000).toISOString(),
      serverTime: new Date().toISOString(),
    });
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      confirmedPaid
    );

    renderWithClient(<BookingRecoveryView appointmentId={confirmedPaid.id} />);

    expect(
      await screen.findByRole("heading", { name: /appointment confirmed/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(
      screen.queryByText(/your reservation has expired/i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /cancel reservation/i })
    ).not.toBeInTheDocument();
  });

  it("blocks unauthorized retrieval of another patient's reservation cleanly (HTTP 403)", async () => {
    vi.mocked(appointmentService.getAppointmentById).mockRejectedValueOnce(
      new ApiClientError({
        status: 403,
        message: "Forbidden",
      })
    );

    renderWithClient(<BookingRecoveryView appointmentId="other-patient-apt" />);

    expect(
      await screen.findByText(/reservation access restricted/i)
    ).toBeInTheDocument();
  });

  it("reconciles with backend when live countdown reaches zero and transitions to Confirmed/Paid if delayed payment cleared (Scenario 03 & 07)", async () => {
    const expiringInOneSecond = createPendingAppointment({
      reservationExpiresAt: new Date(Date.now() + 900).toISOString(),
      serverTime: new Date().toISOString(),
    });

    vi.mocked(appointmentService.getAppointmentById)
      .mockResolvedValueOnce(expiringInOneSecond)
      .mockResolvedValueOnce({
        ...expiringInOneSecond,
        appointmentStatus: "Confirmed",
        paymentStatus: "Paid",
      });

    renderWithClient(
      <BookingRecoveryView appointmentId={expiringInOneSecond.id} />
    );

    expect(
      await screen.findByRole("heading", { name: /appointment reserved/i })
    ).toBeInTheDocument();

    // Wait ~1.5s for the live countdown to hit 00:00 and trigger backend reconciliation
    await waitFor(
      () => {
        expect(appointmentService.getAppointmentById).toHaveBeenCalledTimes(2);
      },
      { timeout: 3500 }
    );

    expect(
      await screen.findByRole("heading", { name: /appointment confirmed/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(
      screen.queryByText(/your reservation has expired/i)
    ).not.toBeInTheDocument();
  });
});
