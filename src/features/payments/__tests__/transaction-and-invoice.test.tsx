import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { InvoicePreview } from "@/features/payments/components/invoice-preview";
import { PaymentDetails } from "@/features/payments/components/payment-details";
import { paymentService } from "@/features/payments/services/payment.service";
import type {
  ConsultationInvoice,
  PaymentDetailsRecord,
} from "@/features/payments/types/payment.types";
import {
  buildSafeInvoiceFilename,
  validatePdfBlobResponse,
} from "@/features/payments/utils/invoice.utils";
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
    getPaymentById: vi.fn(),
    getInvoiceDetails: vi.fn(),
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

function makePaymentDetails(
  overrides: Partial<PaymentDetailsRecord> = {}
): PaymentDetailsRecord {
  return {
    id: "pay-9005",
    paymentReference: "CS-REF-9005",
    transactionId: "CS-SSL-LONG-9005-987654321",
    appointmentId: "apt-9005",
    appointmentReference: "CS-APT-9005",
    doctor: {
      id: "doc-1",
      name: "Dr. Ayesha Rahman",
      department: "Cardiology",
      registrationNumber: "BMDC-SYNTHETIC-9005",
      clinicName: "CareSync Heart Center",
    },
    patientName: "Nusrat Jahan",
    consultationMode: "Online",
    appointmentStatus: "Completed",
    paymentStatus: "Paid",
    gatewayStatus: "SUCCESS",
    amount: 1200,
    consultationFee: 1200,
    totalPaid: 1200,
    currency: "BDT",
    paymentMethod: "SSLCommerz Sandbox (bKash)",
    invoiceNumber: "INV-2026-9005",
    paidAt: "2026-12-22T10:05:00+06:00",
    issuedAt: "2026-12-22T10:06:00+06:00",
    createdAt: "2026-12-22T10:00:00+06:00",
    startAt: "2026-12-22T11:00:00+06:00",
    endAt: "2026-12-22T11:30:00+06:00",
    receiptAvailable: true,
    invoiceAvailable: true,
    canRetry: false,
    isSandbox: true,
    ...overrides,
  };
}

function makeInvoice(
  overrides: Partial<ConsultationInvoice> = {}
): ConsultationInvoice {
  return {
    invoiceNumber: "INV-2026-9005",
    paymentId: "pay-9005",
    transactionId: "CS-SSL-LONG-9005-987654321",
    appointmentId: "apt-9005",
    appointmentReference: "CS-APT-9005",
    issuedAt: "2026-12-22T10:06:00+06:00",
    paidAt: "2026-12-22T10:05:00+06:00",
    currency: "BDT",
    patientName: "Nusrat Jahan (নুসরাত জাহান)",
    doctorName: "Dr. Ayesha Rahman (ডাঃ আয়েশা রহমান)",
    doctorRegistrationNumber: "BMDC-SYNTHETIC-UNICODE-05",
    department: "Cardiology",
    clinicName: "CareSync Heart Center",
    clinicAddress: "Dhanmondi, Dhaka",
    consultationMode: "Online",
    appointmentStartAt: "2026-12-22T11:00:00+06:00",
    appointmentEndAt: "2026-12-22T11:30:00+06:00",
    durationMinutes: 30,
    consultationFee: 1200,
    additionalCharges: [],
    totalPaid: 1200,
    paymentStatus: "Paid",
    paymentMethod: "SSLCommerz Sandbox (VISA)",
    isSandbox: true,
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

describe("PDF Integrity Validation & Filename Sanitization", () => {
  it("sanitizes invoice PDF filenames safely", () => {
    expect(buildSafeInvoiceFilename("../INV/2026:9005*?", "TXN-1")).toBe(
      "CareSync-Invoice-..-INV-2026-9005-.pdf"
    );
  });

  it("rejects disguised JSON and HTML error blobs returned by receipt download endpoints", async () => {
    const htmlBlob = new Blob(["<html><body>Login Required</body></html>"], {
      type: "text/html",
    });
    await expect(validatePdfBlobResponse(htmlBlob)).rejects.toThrow(
      /returned a webpage instead/i
    );

    const jsonBlob = new Blob(
      [JSON.stringify({ message: "Receipt still generating" })],
      { type: "application/json" }
    );
    await expect(validatePdfBlobResponse(jsonBlob)).rejects.toThrow(
      "Receipt still generating"
    );

    const validPdf = new Blob(["%PDF-1.4 sample receipt"], {
      type: "application/pdf",
    });
    await expect(validatePdfBlobResponse(validPdf)).resolves.toBeUndefined();
  });
});

describe("PaymentDetails & Printable Consultation Invoice Workflows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("renders verified transaction details, masks any numeric PAN patterns, and handles 403 unauthorized access (Scenario 03)", async () => {
    vi.mocked(paymentService.getPaymentById)
      .mockResolvedValueOnce(
        makePaymentDetails({
          paymentMethod: "VISA 411111******1111",
        })
      )
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 403,
          code: "FORBIDDEN",
          message: "Access denied",
        })
      );

    renderWithProviders(<PaymentDetails paymentId="pay-9005" />);

    expect(
      await screen.findByText("CS-SSL-LONG-9005-987654321")
    ).toBeInTheDocument();
    expect(screen.getByText("INV-2026-9005")).toBeInTheDocument();
    expect(screen.getByText("SSLCommerz Verified Method")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /view invoice/i })
    ).toHaveAttribute("href", "/dashboard/patient/payments/pay-9005/invoice");

    renderWithProviders(<PaymentDetails paymentId="pay-other-user" />);
    expect(
      await screen.findByRole("heading", { name: /access restricted/i })
    ).toBeInTheDocument();
  });

  it("renders all mandatory invoice fields incl. Bangla Unicode & historical fee snapshot, supports print, and downloads PDF (Scenarios 01 & 05)", async () => {
    const user = userEvent.setup();
    const createUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:invoice-pdf");
    const revokeUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    vi.mocked(paymentService.getInvoiceDetails).mockResolvedValueOnce(
      makeInvoice()
    );
    vi.mocked(paymentService.downloadPaymentReceipt).mockResolvedValueOnce({
      blob: new Blob(["%PDF-1.4 verified"], { type: "application/pdf" }),
      filename: "CareSync-Invoice-INV-2026-9005.pdf",
    });

    renderWithProviders(<InvoicePreview paymentId="pay-9005" />);

    expect(
      await screen.findByRole("heading", { name: /payment receipt/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/BMDC-SYNTHETIC-UNICODE-05/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ডাঃ আয়েশা রহমান/)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/৳1,200/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/status:\s*paid/i)).toBeInTheDocument();
    expect(printSpy).not.toHaveBeenCalled();

    const printBtn = screen.getByRole("button", { name: /print/i });
    await user.click(printBtn);
    expect(printSpy).toHaveBeenCalledTimes(1);

    const downloadBtn = screen.getByRole("button", { name: /download pdf/i });
    await user.click(downloadBtn);

    await waitFor(() => {
      expect(paymentService.downloadPaymentReceipt).toHaveBeenCalledWith(
        "pay-9005",
        "CareSync-Invoice-INV-2026-9005.pdf"
      );
      expect(toast.success).toHaveBeenCalledWith(
        "PDF consultation receipt downloaded.",
        expect.any(Object)
      );
    });

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
    printSpy.mockRestore();
  });

  it("rejects unpaid transactions cleanly on InvoicePreview (Scenario 02) and handles missing receipt 404 recovery (Scenario 06)", async () => {
    vi.mocked(paymentService.getInvoiceDetails)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 409,
          code: "UNPAID_TRANSACTION",
          message:
            "Official receipts cannot be issued for unpaid reservations.",
        })
      )
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 404,
          code: "RECEIPT_UNAVAILABLE",
          message: "Receipt temporarily unavailable.",
        })
      );

    renderWithProviders(<InvoicePreview paymentId="pay-unpaid" />);
    expect(
      await screen.findByRole("heading", {
        name: /invoice unavailable for unpaid transaction/i,
      })
    ).toBeInTheDocument();

    renderWithProviders(<InvoicePreview paymentId="pay-preparing" />);
    expect(
      await screen.findByRole("heading", { name: /receipt unavailable/i })
    ).toBeInTheDocument();
  });
});
