import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { CheckoutContainer } from "@/features/payments/components/checkout-container";
import { paymentService } from "@/features/payments/services/payment.service";
import type { InitiatePaymentResult } from "@/features/payments/types/payment.types";
import { gatewayNavigation } from "@/features/payments/utils/gateway-url.utils";
import { profileService } from "@/features/profile/services/profile.service";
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
    getAppointmentById: vi.fn(),
  },
}));

vi.mock("@/features/profile/services/profile.service", () => ({
  profileService: {
    getProfile: vi.fn(),
  },
}));

vi.mock("@/features/payments/services/payment.service", () => ({
  paymentService: {
    initiatePayment: vi.fn(),
    getPaymentStatus: vi.fn(),
  },
}));

const PATIENT_USER: AuthUser = {
  id: "patient-checkout-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  profileImage: null,
  role: "patient",
  accountStatus: "active",
};

function makeAppointment(
  overrides?: Partial<AppointmentRecord>
): AppointmentRecord {
  const now = Date.now();
  return {
    id: "apt-checkout-1",
    appointmentReference: "CS-APT-882211",
    slotId: "slot-1",
    doctor: {
      id: "doc-1",
      name: "Dr. Ayesha Rahman",
      departmentName: "Cardiology",
      qualifications: ["MBBS", "FCPS"],
      isVerified: true,
      clinicName: "Square Hospitals Ltd.",
      clinicCity: "Dhaka",
    },
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    consultationProgress: "Pending",
    consultationMode: "Online",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-27T10:00:00+06:00",
    endAt: "2026-12-27T10:30:00+06:00",
    symptoms: "PRIVATE_SYMPTOM_SHOULD_NOT_BE_ON_PAYMENT_PAGE",
    medicalHistory: "PRIVATE_HISTORY_SHOULD_NOT_BE_ON_PAYMENT_PAGE",
    reservationExpiresAt: new Date(now + 9 * 60_000).toISOString(),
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

describe("CheckoutContainer & SSLCommerz Payment Initiation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: PATIENT_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
    vi.mocked(profileService.getProfile).mockResolvedValue({
      id: PATIENT_USER.id,
      name: PATIENT_USER.name,
      email: PATIENT_USER.email,
      phone: "+880 1711-223344",
      bio: "",
      profileImage: null,
      role: "patient",
      accountStatus: "active",
    });
  });

  it("renders authoritative fee without private symptoms, blocks duplicate Pay clicks, and redirects to validated SSLCommerz URL (Scenarios 01, 04, 06)", async () => {
    const user = userEvent.setup();
    const redirectSpy = vi
      .spyOn(gatewayNavigation, "redirect")
      .mockImplementation(() => {});

    const apt = makeAppointment();
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(apt);

    let resolveInit!: (val: InitiatePaymentResult) => void;
    vi.mocked(paymentService.initiatePayment).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveInit = resolve;
        })
    );

    renderWithClient(<CheckoutContainer appointmentId={apt.id} />);

    // Authoritative fee displayed, SSLCommerz Sandbox labeled, private symptoms omitted
    expect(await screen.findByText("Dr. Ayesha Rahman")).toBeInTheDocument();
    expect(screen.getAllByText(/৳1,500/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("SSLCommerz Sandbox")).toBeInTheDocument();
    expect(
      screen.queryByText(/PRIVATE_SYMPTOM_SHOULD_NOT_BE_ON_PAYMENT_PAGE/i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/PRIVATE_HISTORY_SHOULD_NOT_BE_ON_PAYMENT_PAGE/i)
    ).not.toBeInTheDocument();

    // Scenario 04: Rapid double-click on Pay button -> strictly ONE API initiation call
    const payBtn = screen.getByRole("button", { name: /pay ৳1,500/i });
    await user.click(payBtn);
    await user.click(payBtn);

    expect(paymentService.initiatePayment).toHaveBeenCalledTimes(1);
    const [payload, opts] = vi.mocked(paymentService.initiatePayment).mock
      .calls[0];
    expect(payload).toEqual({ appointmentId: apt.id });
    expect("amount" in payload).toBe(false);
    expect(opts.idempotencyKey).toMatch(/^pay-/);

    // Resolve with official SSLCommerz sandbox URL -> redirects safely
    const gatewayUrl =
      "https://sandbox.sslcommerz.com/EasyCheckOut/testcde998877";
    resolveInit({
      paymentId: "pay-100",
      paymentReference: "CS-REF-9988",
      gatewayUrl,
    });

    await waitFor(() => {
      expect(redirectSpy).toHaveBeenCalledWith(gatewayUrl);
    });
    redirectSpy.mockRestore();
  });

  it("handles Already Paid, Expired, Cancelled, and Unauthorized 403 checkout states cleanly (Scenario 08)", async () => {
    // Already Paid
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      makeAppointment({
        paymentStatus: "Paid",
        appointmentStatus: "Confirmed",
      })
    );
    const { unmount: unmountPaid } = renderWithClient(
      <CheckoutContainer appointmentId="apt-paid" />
    );
    expect(
      await screen.findByText(/this appointment has already been paid/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /pay ৳/i })
    ).not.toBeInTheDocument();
    unmountPaid();

    // Expired Reservation
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      makeAppointment({
        reservationExpiresAt: new Date(Date.now() - 30_000).toISOString(),
      })
    );
    const { unmount: unmountExpired } = renderWithClient(
      <CheckoutContainer appointmentId="apt-expired" />
    );
    expect(
      await screen.findByText(/your reservation has expired/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /pay ৳/i })
    ).not.toBeInTheDocument();
    unmountExpired();

    // Cancelled Reservation
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      makeAppointment({
        appointmentStatus: "Cancelled",
      })
    );
    const { unmount: unmountCancelled } = renderWithClient(
      <CheckoutContainer appointmentId="apt-cancelled" />
    );
    expect(
      await screen.findByText(/this appointment has been cancelled/i)
    ).toBeInTheDocument();
    unmountCancelled();

    // Unauthorized (403)
    vi.mocked(appointmentService.getAppointmentById).mockRejectedValueOnce(
      new ApiClientError({ status: 403, message: "Forbidden" })
    );
    renderWithClient(<CheckoutContainer appointmentId="apt-other-user" />);
    expect(
      await screen.findByText(/checkout access restricted/i)
    ).toBeInTheDocument();
  });

  it("reuses the same Idempotency-Key on gateway 503 retry", async () => {
    const user = userEvent.setup();
    const redirectSpy = vi
      .spyOn(gatewayNavigation, "redirect")
      .mockImplementation(() => {});

    const apt = makeAppointment();
    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(apt);
    vi.mocked(paymentService.initiatePayment)
      .mockRejectedValueOnce(
        new ApiClientError({ status: 503, message: "Gateway unavailable" })
      )
      .mockResolvedValueOnce({
        paymentId: "pay-retry-1",
        paymentReference: "CS-REF-RETRY",
        gatewayUrl: "https://sandbox.sslcommerz.com/EasyCheckOut/testretry1",
      });

    renderWithClient(<CheckoutContainer appointmentId={apt.id} />);

    const payBtn = await screen.findByRole("button", { name: /pay ৳1,500/i });
    await user.click(payBtn);

    expect(
      await screen.findByText(/sslcommerz payment gateway is temporarily unavailable/i)
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", {
      name: /retry payment ৳1,500/i,
    });
    await user.click(retryBtn);

    await waitFor(() => {
      expect(paymentService.initiatePayment).toHaveBeenCalledTimes(2);
    });

    const key1 = vi.mocked(paymentService.initiatePayment).mock.calls[0][1]
      .idempotencyKey;
    const key2 = vi.mocked(paymentService.initiatePayment).mock.calls[1][1]
      .idempotencyKey;
    expect(key1).toBe(key2);
    redirectSpy.mockRestore();
  });
});
