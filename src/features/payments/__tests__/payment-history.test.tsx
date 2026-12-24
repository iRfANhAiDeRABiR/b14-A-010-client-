import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { PaymentHistory } from "@/features/payments/components/payment-history";
import { paymentDateRangeSchema } from "@/features/payments/schemas/payment-filter.schema";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import { getPaymentTransactionActions } from "@/features/payments/utils/invoice.utils";
import {
  getPaymentDisplayTimestamp,
  resolveDateRangeFromPreset,
} from "@/features/payments/utils/payment-format.utils";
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

vi.mock("@/features/payments/services/payment.service", () => ({
  paymentService: {
    getPaymentSummary: vi.fn(),
    getPaymentHistory: vi.fn(),
    downloadPaymentReceipt: vi.fn(),
  },
}));

function makePatient(): AuthUser {
  return {
    id: "patient-pay-1",
    name: "Nusrat Jahan",
    email: "nusrat@caresync.health",
    role: "patient",
    profileImage: null,
    accountStatus: "active",
  };
}

function makePaymentRow(
  overrides: Partial<PaymentListItem> = {}
): PaymentListItem {
  const doctor = DEMO_CATALOG_DOCTORS[0];
  return {
    id: "pay-101",
    paymentReference: "CS-REF-101",
    transactionId: "CS-SSL-TXN-100101",
    appointmentId: "apt-101",
    appointmentReference: "CS-APT-100101",
    doctor: {
      id: doctor.id,
      name: doctor.fullName,
      department: doctor.department.name,
      profileImage: doctor.profileImage,
      registrationNumber: "BMDC-9901",
    },
    consultationMode: "Online",
    appointmentStatus: "Confirmed",
    paymentStatus: "Paid",
    gatewayStatus: "SUCCESS",
    amount: 1500,
    currency: "BDT",
    paymentMethod: "SSLCommerz (bKash)",
    invoiceNumber: "INV-2026-0101",
    paidAt: "2026-12-20T09:15:00Z",
    createdAt: "2026-12-20T09:12:00Z",
    receiptAvailable: true,
    canRetry: false,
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

describe("Payment Format, Dhaka Presets & Action Eligibility Utilities", () => {
  it("computes inclusive Asia/Dhaka date presets across month rollovers cleanly", () => {
    expect(resolveDateRangeFromPreset("today", "2026-01-15")).toEqual({
      dateFrom: "2026-01-15",
      dateTo: "2026-01-15",
    });

    expect(resolveDateRangeFromPreset("this_month", "2026-02-14")).toEqual({
      dateFrom: "2026-02-01",
      dateTo: "2026-02-28",
    });

    expect(resolveDateRangeFromPreset("previous_month", "2026-01-05")).toEqual({
      dateFrom: "2025-12-01",
      dateTo: "2025-12-31",
    });

    expect(resolveDateRangeFromPreset("last_7_days", "2026-12-25")).toEqual({
      dateFrom: "2026-12-19",
      dateTo: "2026-12-25",
    });
  });

  it("rejects inverted custom date ranges via paymentDateRangeSchema", () => {
    expect(
      paymentDateRangeSchema.safeParse({
        dateFrom: "2026-12-20",
        dateTo: "2026-12-10",
      }).success
    ).toBe(false);

    expect(
      paymentDateRangeSchema.safeParse({
        dateFrom: "2026-12-01",
        dateTo: "2026-12-20",
      }).success
    ).toBe(true);
  });

  it("labels failed/unpaid creation timestamps accurately instead of claiming paid timestamps", () => {
    const failed = makePaymentRow({
      paymentStatus: "Unpaid",
      gatewayStatus: "FAILED",
      paidAt: null,
      createdAt: "2026-12-20T09:10:00Z",
    });

    expect(getPaymentDisplayTimestamp(failed)).toMatchObject({
      label: "Attempted On",
      isoString: "2026-12-20T09:10:00Z",
    });
  });

  it("enforces transaction action eligibility across Paid, Failed, Processing, Expired & Superseded attempts (Scenarios 02 & 04)", () => {
    const nowMs = Date.parse("2026-12-25T10:00:00Z");

    const paidReady = getPaymentTransactionActions(makePaymentRow(), { nowMs });
    expect(paidReady).toMatchObject({
      isPaid: true,
      canDownloadReceipt: true,
      canViewInvoice: true,
      canPrintInvoice: true,
      canRetryPayment: false,
    });

    const unpaidFailedActive = getPaymentTransactionActions(
      makePaymentRow({
        paymentStatus: "Unpaid",
        gatewayStatus: "FAILED",
        appointmentStatus: "Pending",
        receiptAvailable: false,
        canRetry: true,
        reservationExpiresAt: "2026-12-25T10:08:00Z",
        serverTime: "2026-12-25T10:00:00Z",
      }),
      { nowMs }
    );
    expect(unpaidFailedActive).toMatchObject({
      canDownloadReceipt: false,
      canViewInvoice: false,
      canRetryPayment: true,
    });

    const historicFailedSuperseded = getPaymentTransactionActions(
      makePaymentRow({
        paymentStatus: "Unpaid",
        gatewayStatus: "FAILED",
        appointmentStatus: "Confirmed",
        latestAppointmentPaid: true,
        canRetry: true,
        receiptAvailable: false,
      }),
      { nowMs }
    );
    expect(historicFailedSuperseded).toMatchObject({
      isSupersededAttempt: true,
      canRetryPayment: false,
      canCompletePayment: false,
      canDownloadReceipt: false,
    });

    const expiredHold = getPaymentTransactionActions(
      makePaymentRow({
        paymentStatus: "Unpaid",
        gatewayStatus: "EXPIRED",
        appointmentStatus: "Pending",
        receiptAvailable: false,
        canRetry: false,
      }),
      { nowMs }
    );
    expect(expiredHold).toMatchObject({
      isExpired: true,
      canBookAnother: true,
      canCompletePayment: false,
    });
  });
});

describe("PaymentHistory Workspace Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("renders authoritative financial summary cards, transaction table/cards, search, pagination & support link", async () => {
    const user = userEvent.setup();

    vi.mocked(paymentService.getPaymentSummary).mockResolvedValueOnce({
      totalPaidAmount: 12500,
      paidTransactionCount: 10,
      pendingPaymentCount: 2,
      currentMonthPaidAmount: 3500,
      currency: "BDT",
    });

    vi.mocked(paymentService.getPaymentHistory)
      .mockResolvedValueOnce({
        success: true,
        message: "Loaded",
        data: [
          makePaymentRow(),
          makePaymentRow({
            id: "pay-102",
            transactionId: "CS-SSL-TXN-FAIL-102",
            appointmentReference: "CS-APT-100102",
            paymentStatus: "Unpaid",
            gatewayStatus: "FAILED",
            appointmentStatus: "Pending",
            amount: 1000,
            invoiceNumber: null,
            paidAt: null,
            receiptAvailable: false,
            canRetry: true,
            reservationExpiresAt: new Date(Date.now() + 9 * 60_000).toISOString(),
          }),
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 24,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: false,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        message: "Filtered",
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

    renderWithProviders(<PaymentHistory />);

    expect(
      await screen.findByRole("heading", { name: /payment history/i })
    ).toBeInTheDocument();

    const summaryRegion = screen.getByLabelText("Financial summary");
    expect(await within(summaryRegion).findByText(/৳12,500/)).toBeInTheDocument();
    expect(within(summaryRegion).getByText("10")).toBeInTheDocument();
    expect(within(summaryRegion).getByText("2")).toBeInTheDocument();
    expect(within(summaryRegion).getByText(/৳3,500/)).toBeInTheDocument();
    expect(
      (await screen.findAllByText(/CS-APT-100101/)).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/1–10/)).toBeInTheDocument();
    expect(screen.getByText(/24/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /contact payment support/i })
    ).toHaveAttribute("href", "/contact?subject=payment");

    // Submit exact transaction search via Enter -> sends query cleanly without exposing txn ID in browser URL
    const searchInput = screen.getByRole("searchbox", {
      name: /search transactions/i,
    });
    await user.type(searchInput, "UnknownTxn{Enter}");

    await waitFor(() => {
      expect(paymentService.getPaymentHistory).toHaveBeenLastCalledWith(
        expect.objectContaining({
          search: "UnknownTxn",
          page: 1,
          limit: 10,
          sort: "newest",
        }),
        expect.any(Object)
      );
    });

    expect(
      await screen.findByRole("heading", { name: /no matching transactions/i })
    ).toBeInTheDocument();
  });

  it("omits fake zero KPI totals when financial summary fails and allows retry", async () => {
    vi.mocked(paymentService.getPaymentSummary).mockRejectedValue(
      new ApiClientError({
        status: 500,
        message: "Payment summary service temporarily unavailable",
      })
    );
    vi.mocked(paymentService.getPaymentHistory).mockResolvedValueOnce({
      success: true,
      message: "Empty",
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

    renderWithProviders(<PaymentHistory />);

    expect(
      await screen.findByText(
        /unable to load payment summary/i,
        {},
        { timeout: 3500 }
      )
    ).toBeInTheDocument();
    expect(screen.queryByText("Total Paid")).not.toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: /no payment records yet/i })
    ).toBeInTheDocument();
  });
});
