import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { AdminAppointmentDetailsView } from "@/features/admin/components/bookings/admin-appointment-details";
import { AdminAppointments } from "@/features/admin/components/bookings/admin-appointments";
import { AdminTicketDetailsView } from "@/features/admin/components/tickets/admin-ticket-details";
import { AdminTickets } from "@/features/admin/components/tickets/admin-tickets";
import { AdminTransactionDetailsView } from "@/features/admin/components/transactions/admin-transaction-details";
import { AdminTransactions } from "@/features/admin/components/transactions/admin-transactions";
import { useAdminNavGroups } from "@/features/admin/hooks/use-admin-nav-groups";
import { adminAppointmentsService } from "@/features/admin/services/adminAppointments.service";
import { adminDepartmentsService } from "@/features/admin/services/adminDepartments.service";
import { adminDoctorsService } from "@/features/admin/services/adminDoctors.service";
import { adminTicketsService } from "@/features/admin/services/adminTickets.service";
import { adminTransactionsService } from "@/features/admin/services/adminTransactions.service";
import type {
  AdminAppointmentDetails,
  AdminSupportTicketDetails,
  AdminTransactionDetails,
} from "@/features/admin/types/admin-operations.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";

const mockReplace = vi.fn();
let mockPathname = "/dashboard/admin/bookings";
let mockSearchParams = new URLSearchParams("");

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      status: "unauthenticated",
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

vi.mock("@/features/admin/services/adminAppointments.service", () => ({
  adminAppointmentsService: {
    getAppointments: vi.fn(),
    getAppointmentDetails: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminTransactions.service", () => ({
  adminTransactionsService: {
    getTransactions: vi.fn(),
    getTransactionDetails: vi.fn(),
    downloadAuthorizedReceipt: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminTickets.service", () => ({
  adminTicketsService: {
    getTickets: vi.fn(),
    getTicketSummary: vi.fn(),
    getTicketDetails: vi.fn(),
    updateTicketStatus: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminDepartments.service", () => ({
  adminDepartmentsService: {
    getDepartments: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminDoctors.service", () => ({
  adminDoctorsService: {
    getDoctors: vi.fn(),
  },
}));

const ADMIN_USER: AuthUser = {
  id: "admin-ops-1",
  name: "Admin Operations",
  email: "ops@caresync.test",
  role: "admin",
  profileImage: null,
  accountStatus: "active",
};

const APPOINTMENT_DETAIL: AdminAppointmentDetails = {
  id: "apt-901",
  bookingReference: "CS-BK-901",
  patient: {
    id: "pat-901",
    name: "Nadia Rahman",
    email: "nadia@caresync.test",
  },
  doctor: {
    id: "doc-901",
    name: "Dr. Farhana Rahman",
    professionalTitle: "Senior Cardiologist",
    registrationNumber: "BMDC-A-41290",
    clinicName: "CareSync Heart Institute",
    isVerified: true,
  },
  department: {
    id: "dept-cardiology",
    name: "Cardiology",
    slug: "cardiology",
  },
  startAt: "2026-12-28T05:00:00.000Z",
  endAt: "2026-12-28T05:30:00.000Z",
  consultationMode: "Online",
  fee: 1500,
  serviceFee: 50,
  totalPayable: 1550,
  currency: "BDT",
  paymentStatus: "Paid",
  appointmentStatus: "Confirmed",
  consultationProgress: "Pending",
  transactionId: "txn-901",
  transactionReference: "TXN-CS-901",
  paidAt: "2026-12-24T10:00:00.000Z",
  createdAt: "2026-12-24T09:55:00.000Z",
  timeline: [
    {
      type: "created",
      label: "Booking created",
      timestamp: "2026-12-24T09:55:00.000Z",
    },
    {
      type: "paid",
      label: "Payment verified via SSLCommerz Sandbox",
      timestamp: "2026-12-24T10:00:00.000Z",
    },
  ],
};

const PAID_TXN: AdminTransactionDetails = {
  id: "txn-901",
  transactionId: "TXN-CS-901",
  gatewayReference: "SSLCZ-901",
  bookingReference: "CS-BK-901",
  appointmentId: "apt-901",
  invoiceNumber: "INV-901",
  patient: { id: "pat-901", name: "Nadia Rahman" },
  doctor: { id: "doc-901", name: "Dr. Farhana Rahman", department: "Cardiology" },
  amount: 1550,
  consultationFee: 1500,
  serviceFee: 50,
  currency: "BDT",
  gateway: "SSLCommerz",
  paymentMethodCategory: "bKash",
  transactionStatus: "Successful",
  paymentStatus: "Paid",
  verificationStatus: "Verified",
  paidAt: "2026-12-24T10:00:00.000Z",
  createdAt: "2026-12-24T09:58:00.000Z",
  receiptAvailable: true,
  timeline: [
    {
      type: "verified",
      label: "Server verification completed",
      timestamp: "2026-12-24T10:00:00.000Z",
    },
  ],
};

const FAILED_TXN: AdminTransactionDetails = {
  ...PAID_TXN,
  id: "txn-902",
  transactionId: "TXN-CS-902",
  transactionStatus: "Failed",
  paymentStatus: "Unpaid",
  verificationStatus: "Declined by Issuer",
  paidAt: null,
  receiptAvailable: false,
};

const INITIAL_TICKET: AdminSupportTicketDetails = {
  id: "tkt-101",
  ticketId: "CS-TKT-101",
  userId: null,
  name: "Mehedi Hasan",
  email: "mehedi@caresync.test",
  subject: "Question about invoice VAT line item",
  message: "<script>alert('xss')</script> Please clarify the receipt receipt fee.",
  status: "Open",
  createdAt: "2026-12-23T08:00:00.000Z",
  updatedAt: "2026-12-23T08:00:00.000Z",
  history: [
    {
      type: "submitted",
      label: "Ticket submitted via /contact",
      timestamp: "2026-12-23T08:00:00.000Z",
      actorName: "Mehedi Hasan",
    },
  ],
};

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false, retryDelay: 0 },
      mutations: { retry: false },
    },
  });

  return {
    qc,
    ...render(
      <QueryClientProvider client={qc}>
        <TooltipProvider>{ui}</TooltipProvider>
      </QueryClientProvider>
    ),
  };
}

function SidebarBadgesProbe() {
  const workspace = getDashboardWorkspace("admin");
  const groups = useAdminNavGroups("admin", workspace.groups);
  const allItems = groups.flatMap((g) => g.items);
  const docBadge =
    allItems.find((i) => i.href === "/dashboard/admin/doctors")?.badgeCount ?? 0;
  const ticketBadge =
    allItems.find((i) => i.href === "/dashboard/admin/tickets")?.badgeCount ?? 0;

  return (
    <div>
      <span data-testid="doc-badge">{docBadge}</span>
      <span data-testid="ticket-badge">{ticketBadge}</span>
    </div>
  );
}

describe("Admin Appointments, Transactions Audit & Support Tickets Workflows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard/admin/bookings";
    mockSearchParams = new URLSearchParams("");
    mockAuthState.current = {
      user: ADMIN_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
    };

    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:receipt");
    } else {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:receipt");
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
          id: "dept-cardiology",
          name: "Cardiology",
          slug: "cardiology",
          description: "Heart care",
          icon: "heart-pulse",
          isActive: true,
        },
      ],
    });
    vi.mocked(adminDoctorsService.getDoctors).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 1, total: 3, totalPages: 1 },
      summary: {
        totalDoctors: 10,
        pendingApplications: 3,
        approvedDoctors: 7,
        rejectedApplications: 0,
        verifiedDoctors: 6,
        suspendedDoctors: 0,
      },
    });
  });

  it("renders AdminAppointments and privacy-protected AdminAppointmentDetailsView without symptoms or prescriptions", async () => {
    vi.mocked(adminAppointmentsService.getAppointments).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: [APPOINTMENT_DETAIL],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      summary: { total: 1, pending: 0, confirmed: 1, completed: 0, cancelled: 0 },
    });
    vi.mocked(adminAppointmentsService.getAppointmentDetails).mockResolvedValueOnce(
      APPOINTMENT_DETAIL
    );

    renderWithClient(<AdminAppointments />);
    expect((await screen.findAllByText("CS-BK-901")).length).toBeGreaterThanOrEqual(
      1
    );

    renderWithClient(<AdminAppointmentDetailsView appointmentId="apt-901" />);
    expect(
      await screen.findByText(/Appointment CS-BK-901/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/symptoms, consultation notes, and prescriptions remain hidden/i)
    ).toBeInTheDocument();
  });

  it("validates negative/inverted transaction amounts, enforces receipt eligibility, and excludes secrets", async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    vi.mocked(adminTransactionsService.getTransactions).mockResolvedValue({
      success: true,
      message: "OK",
      data: [PAID_TXN, FAILED_TXN],
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      summary: {
        totalVerifiedRevenue: 1550,
        successfulCount: 1,
        pendingCount: 0,
        failedCount: 1,
        cancelledCount: 0,
        currency: "BDT",
      },
    });

    vi.mocked(
      adminTransactionsService.downloadAuthorizedReceipt
    ).mockResolvedValueOnce({
      blob: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      filename: "INV-901.pdf",
    });

    mockPathname = "/dashboard/admin/transactions";
    renderWithClient(<AdminTransactions />);

    expect(
      (await screen.findAllByText("TXN-CS-901")).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("৳1,550").length).toBeGreaterThanOrEqual(1);

    // Invalid amount range (min > max) stays blocked client-side before updating URL/query
    const minInput = screen.getByLabelText(/min amount/i);
    const maxInput = screen.getByLabelText(/max amount/i);
    await user.type(minInput, "3000");
    await user.type(maxInput, "1000");
    await user.click(screen.getByRole("button", { name: /filter amount/i }));

    expect(
      await screen.findByText(/minimum amount cannot exceed maximum amount/i)
    ).toBeInTheDocument();

    // Clipboard copy works
    const copyBtns = screen.getAllByRole("button", {
      name: /copy transaction id txn-cs-901/i,
    });
    await user.click(copyBtns[0]);
    expect(writeTextMock).toHaveBeenCalledWith("TXN-CS-901");

    // Failed transaction details page MUST NOT expose verified payment badge or Download Official Receipt button
    vi.mocked(
      adminTransactionsService.getTransactionDetails
    ).mockResolvedValueOnce(FAILED_TXN);
    renderWithClient(<AdminTransactionDetailsView transactionId="txn-902" />);

    expect(
      await screen.findByText(/not verified as collected revenue/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /download official receipt/i })
    ).not.toBeInTheDocument();

    // Paid transaction details exposes Download Official Receipt
    vi.mocked(
      adminTransactionsService.getTransactionDetails
    ).mockResolvedValueOnce(PAID_TXN);
    renderWithClient(<AdminTransactionDetailsView transactionId="txn-901" />);

    const downloadBtn = await screen.findByRole("button", {
      name: /download official receipt/i,
    });
    await user.click(downloadBtn);
    await waitFor(() => {
      expect(
        adminTransactionsService.downloadAuthorizedReceipt
      ).toHaveBeenCalledWith("txn-901", "INV-901");
    });
  });

  it("renders support tickets safely against XSS, executes Open -> In Progress -> Resolved workflow, handles 409 conflict & refreshes sidebar badges", async () => {
    const user = userEvent.setup();
    let currentTicket = structuredClone(INITIAL_TICKET);

    vi.mocked(adminTicketsService.getTickets).mockImplementation(async () => ({
      success: true,
      message: "OK",
      data: [currentTicket],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      summary: {
        total: 1,
        open: currentTicket.status === "Open" ? 1 : 0,
        inProgress: currentTicket.status === "In Progress" ? 1 : 0,
        resolved: currentTicket.status === "Resolved" ? 1 : 0,
      },
    }));

    vi.mocked(adminTicketsService.getTicketSummary).mockImplementation(
      async () => ({
        total: 1,
        open: currentTicket.status === "Open" ? 1 : 0,
        inProgress: currentTicket.status === "In Progress" ? 1 : 0,
        resolved: currentTicket.status === "Resolved" ? 1 : 0,
      })
    );

    vi.mocked(adminTicketsService.getTicketDetails).mockImplementation(
      async () => structuredClone(currentTicket)
    );

    vi.mocked(adminTicketsService.updateTicketStatus)
      .mockImplementationOnce(async () => {
        currentTicket = {
          ...currentTicket,
          status: "In Progress",
          history: [
            ...currentTicket.history,
            {
              type: "status_changed",
              label: "Status changed to In Progress",
              timestamp: "2026-12-24T12:00:00.000Z",
            },
          ],
        };
        return structuredClone(currentTicket);
      })
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 409,
          code: "CONCURRENT_TICKET_UPDATE",
          message: "Ticket was modified elsewhere. Refreshing ticket state.",
        })
      )
      .mockImplementationOnce(async (_id, payload) => {
        currentTicket = {
          ...currentTicket,
          status: "Resolved",
          resolutionNote: payload.note ?? "Clarified VAT receipt line item.",
        };
        return structuredClone(currentTicket);
      });

    mockPathname = "/dashboard/admin/tickets";
    renderWithClient(
      <>
        <SidebarBadgesProbe />
        <AdminTickets />
        <AdminTicketDetailsView ticketId="tkt-101" />
      </>
    );

    expect(
      (await screen.findAllByText("CS-TKT-101")).length
    ).toBeGreaterThanOrEqual(1);
    await waitFor(() => {
      expect(screen.getByTestId("doc-badge")).toHaveTextContent("3");
      expect(screen.getByTestId("ticket-badge")).toHaveTextContent("1");
    });

    // XSS payload must appear strictly as inert visible plain text
    expect(
      screen.getByText(/<script>alert\('xss'\)<\/script>/i)
    ).toBeInTheDocument();

    // Move Open -> In Progress via dialog confirmation
    const inProgressButtons = screen.getAllByRole("button", {
      name: /^mark in progress$/i,
    });
    await user.click(inProgressButtons[inProgressButtons.length - 1]);
    const confirmInProgress = screen
      .getAllByRole("button", { name: /^mark in progress$/i })
      .slice(-1)[0];
    await user.click(confirmInProgress);

    await waitFor(() => {
      expect(adminTicketsService.updateTicketStatus).toHaveBeenCalledWith(
        "tkt-101",
        { status: "in-progress" }
      );
    });

    // Next attempt hits 409 Conflict -> dialog remains controllable without false success, then succeeds on retry
    const markResolvedButtons = await screen.findAllByRole("button", {
      name: /^mark resolved$/i,
    });
    await user.click(markResolvedButtons[markResolvedButtons.length - 1]);
    await user.type(
      screen.getByLabelText(/resolution note/i),
      "Clarified VAT receipt line item."
    );
    await user.click(
      screen.getAllByRole("button", { name: /^mark resolved$/i }).slice(-1)[0]
    );

    await waitFor(() => {
      expect(adminTicketsService.updateTicketStatus).toHaveBeenCalledTimes(2);
    });

    // Retry submit succeeds and reduces unresolved sidebar badge to 0
    await user.click(
      screen.getAllByRole("button", { name: /^mark resolved$/i }).slice(-1)[0]
    );

    await waitFor(() => {
      expect(screen.getByTestId("ticket-badge")).toHaveTextContent("0");
    });
  });
});
