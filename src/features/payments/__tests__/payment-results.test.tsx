import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { PaymentResultLayout } from "@/features/payments/components/payment-result-layout";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { ApiClientError } from "@/lib/api";

let mockSearchParams = new URLSearchParams();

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

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/payments/services/payment.service", () => ({
  paymentService: {
    initiatePayment: vi.fn(),
    getPaymentStatus: vi.fn(),
    downloadPaymentReceipt: vi.fn(),
  },
}));

const PATIENT_USER: AuthUser = {
  id: "patient-result-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  profileImage: null,
  role: "patient",
  accountStatus: "active",
};

function makePaymentRecord(
  overrides?: Partial<PaymentStatusRecord>
): PaymentStatusRecord {
  const now = Date.now();
  return {
    paymentId: "pay-501",
    paymentReference: "CS-REF-501",
    transactionId: "CS-SSL-501999",
    appointmentId: "apt-501",
    appointmentReference: "CS-APT-501999",
    paymentStatus: "Paid",
    gatewayStatus: "SUCCESS",
    appointmentStatus: "Confirmed",
    consultationProgress: "Pending",
    amount: 1200,
    currency: "BDT",
    paidAt: new Date(now).toISOString(),
    canRetry: false,
    doctor: {
      id: "doc-1",
      name: "Dr. Ayesha Rahman",
      departmentName: "Cardiology",
    },
    consultationMode: "Online",
    startAt: "2026-12-27T10:00:00+06:00",
    endAt: "2026-12-27T10:30:00+06:00",
    reservationExpiresAt: new Date(now + 6 * 60_000).toISOString(),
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

describe("Payment Verification & /success, /fail, /cancel Reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams();
    mockAuthState.current = {
      user: PATIENT_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("never displays fake payment success when /success is visited without a valid reference (Scenario 05)", () => {
    mockSearchParams = new URLSearchParams("paid=true");
    renderWithClient(<PaymentResultLayout routeHint="success" />);

    expect(
      screen.getByText(/unable to locate this payment/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /payment successful/i })
    ).not.toBeInTheDocument();
    expect(paymentService.getPaymentStatus).not.toHaveBeenCalled();
  });

  it("displays verified Paid & Confirmed details on /success and never re-initiates payment on refresh (Scenarios 01 & 07)", async () => {
    mockSearchParams = new URLSearchParams("ref=CS-REF-501");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord()
    );

    renderWithClient(<PaymentResultLayout routeHint="success" />);

    expect(
      await screen.findByRole("heading", { name: /payment successful/i })
    ).toBeInTheDocument();
    expect(screen.getByText("CS-SSL-501999")).toBeInTheDocument();
    expect(screen.getByText("CS-APT-501999")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText(/৳1,200/)).toBeInTheDocument();
    expect(paymentService.initiatePayment).not.toHaveBeenCalled();
  });

  it("displays failed result with eligible Retry Payment link on /fail, and reconciles Paid record even on /fail (Scenario 02 & Scenario D)", async () => {
    mockSearchParams = new URLSearchParams("ref=CS-REF-FAIL");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord({
        paymentStatus: "Unpaid",
        gatewayStatus: "FAILED",
        appointmentStatus: "Pending",
        canRetry: true,
      })
    );

    const { unmount } = renderWithClient(
      <PaymentResultLayout routeHint="fail" />
    );

    expect(
      await screen.findByRole("heading", {
        name: /payment could not be completed/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /retry payment/i })
    ).toHaveAttribute("href", "/checkout/apt-501");
    expect(
      screen.getByRole("link", { name: /contact support/i })
    ).toHaveAttribute("href", "/contact?subject=payment");
    unmount();

    // Scenario D: User lands on /fail, but backend verified Paid + Confirmed -> shows verified Success!
    mockSearchParams = new URLSearchParams("ref=CS-REF-PAID-LATER");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord({
        paymentStatus: "Paid",
        gatewayStatus: "SUCCESS",
        appointmentStatus: "Confirmed",
      })
    );
    renderWithClient(<PaymentResultLayout routeHint="fail" />);
    expect(
      await screen.findByRole("heading", { name: /payment successful/i })
    ).toBeInTheDocument();
  });

  it("shows Payment Cancelled with active Pending reservation and Resume Payment on /cancel without cancelling appointment (Scenario 03)", async () => {
    mockSearchParams = new URLSearchParams("ref=CS-REF-CANCEL");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord({
        paymentStatus: "Unpaid",
        gatewayStatus: "CANCELLED",
        appointmentStatus: "Pending",
        canRetry: true,
      })
    );

    renderWithClient(<PaymentResultLayout routeHint="cancel" />);

    expect(
      await screen.findByRole("heading", { name: /payment cancelled/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Unpaid")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /resume payment/i })
    ).toHaveAttribute("href", "/checkout/apt-501");
  });

  it("polls bounded verification on PROCESSING and upgrades to Payment Successful once verified (Scenario 09)", async () => {
    mockSearchParams = new URLSearchParams("ref=CS-REF-DELAYED");
    vi.mocked(paymentService.getPaymentStatus)
      .mockResolvedValueOnce(
        makePaymentRecord({
          paymentStatus: "Unpaid",
          gatewayStatus: "PROCESSING",
          appointmentStatus: "Pending",
        })
      )
      .mockResolvedValueOnce(
        makePaymentRecord({
          paymentStatus: "Paid",
          gatewayStatus: "SUCCESS",
          appointmentStatus: "Confirmed",
        })
      );

    renderWithClient(<PaymentResultLayout routeHint="success" />);

    expect(
      await screen.findByRole("heading", { name: /verifying your payment/i })
    ).toBeInTheDocument();

    // Wait for bounded polling cycle (~2.5s) to retrieve verified Paid status
    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", { name: /payment successful/i })
        ).toBeInTheDocument();
      },
      { timeout: 4500 }
    );
  });

  it("handles cross-patient 403 rejection (Scenario 10) and Paid-after-expiry reconciliation (Scenario 11)", async () => {
    // Scenario 10: Wrong patient -> 403 Forbidden
    mockSearchParams = new URLSearchParams("ref=CS-REF-OTHER");
    vi.mocked(paymentService.getPaymentStatus).mockRejectedValueOnce(
      new ApiClientError({ status: 403, message: "Forbidden" })
    );

    const { unmount } = renderWithClient(
      <PaymentResultLayout routeHint="success" />
    );
    expect(
      await screen.findByText(/payment access restricted/i)
    ).toBeInTheDocument();
    expect(screen.queryByText("CS-SSL-501999")).not.toBeInTheDocument();
    unmount();

    // Scenario 11: Payment verified after reservation expired -> never falsely confirms slot!
    mockSearchParams = new URLSearchParams("ref=CS-REF-EXPIRED-PAID");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord({
        paymentStatus: "Paid",
        gatewayStatus: "REQUIRES_RECONCILIATION",
        appointmentStatus: "Cancelled",
      })
    );

    renderWithClient(<PaymentResultLayout routeHint="success" />);
    expect(
      await screen.findByRole("heading", {
        name: /payment received — reconciliation required/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /contact payment support/i })
    ).toHaveAttribute("href", "/contact?subject=payment");
  });

  it("enables Download PDF Receipt, View Invoice, and View Payment History on verified /success (Scenario 07)", async () => {
    const user = userEvent.setup();
    const createUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:success-receipt");
    const revokeUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    mockSearchParams = new URLSearchParams("ref=CS-REF-501");
    vi.mocked(paymentService.getPaymentStatus).mockResolvedValueOnce(
      makePaymentRecord({
        invoiceNumber: "INV-2026-501",
      })
    );
    vi.mocked(paymentService.downloadPaymentReceipt).mockResolvedValueOnce({
      blob: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      filename: "CareSync-Invoice-INV-2026-501.pdf",
    });

    renderWithClient(<PaymentResultLayout routeHint="success" />);

    const downloadBtn = await screen.findByRole("button", {
      name: /download pdf receipt/i,
    });
    expect(
      screen.getByRole("link", { name: /view invoice/i })
    ).toHaveAttribute("href", "/dashboard/patient/payments/pay-501/invoice");
    expect(
      screen.getByRole("link", { name: /view payment history/i })
    ).toHaveAttribute("href", "/dashboard/patient/payments");

    await user.click(downloadBtn);
    await waitFor(() => {
      expect(paymentService.downloadPaymentReceipt).toHaveBeenCalledWith(
        "pay-501",
        "CareSync-Invoice-INV-2026-501.pdf"
      );
    });

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
    clickSpy.mockRestore();
  });
});
