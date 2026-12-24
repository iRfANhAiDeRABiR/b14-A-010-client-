import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DashboardShell } from "@/components/dashboard/layout/dashboard-shell";
import { AdminOverview } from "@/components/dashboard/overview/admin-overview";
import { OperatorOverview } from "@/components/dashboard/overview/operator-overview";
import { PatientOverview } from "@/components/dashboard/overview/patient-overview";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  DASHBOARD_SIDEBAR_STORAGE_KEY,
  getDashboardWorkspace,
  isDashboardNavItemActive,
  resolveDashboardBreadcrumbs,
} from "@/constants/dashboard-navigation";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { analyticsService } from "@/features/analytics/services/analytics.service";
import { consultationService } from "@/features/consultations/services/consultation.service";
import { operatorService } from "@/features/operator/services/operator.service";
import { patientService } from "@/features/patient/services/patient.service";
import { paymentService } from "@/features/payments/services/payment.service";
import { savedDoctorService } from "@/features/saved-specialists/services/saved-doctor.service";
import { slotService } from "@/features/schedule/services/slot.service";

const mockLogout = vi.fn().mockResolvedValue(undefined);
let mockPathname = "/dashboard/patient";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
      logout: vi.fn(),
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "light",
    setTheme: vi.fn(),
  }),
}));

vi.mock("@/features/analytics/services/analytics.service", () => ({
  analyticsService: {
    getOperatorAnalytics: vi.fn(),
  },
}));

vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({
      children,
    }: {
      children: React.ReactNode;
    }) => (
      <div style={{ width: 640, height: 220 }}>{children}</div>
    ),
  };
});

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

vi.mock("@/features/saved-specialists/services/saved-doctor.service", () => ({
  savedDoctorService: {
    getSavedSpecialists: vi.fn(),
    saveSpecialist: vi.fn(),
    removeSavedSpecialist: vi.fn(),
  },
}));

vi.mock("@/features/operator/services/operator.service", () => ({
  operatorService: {
    getOperatorProfile: vi.fn(),
    submitApplication: vi.fn(),
    uploadVerificationDocument: vi.fn(),
  },
}));

vi.mock("@/features/patient/services/patient.service", () => ({
  patientService: {
    getPatientAnalytics: vi.fn(),
  },
}));

vi.mock("@/features/payments/services/payment.service", () => ({
  paymentService: {
    getPaymentSummary: vi.fn(),
    getPaymentHistory: vi.fn(),
    downloadPaymentReceipt: vi.fn(),
  },
}));

vi.mock("@/features/schedule/services/slot.service", () => ({
  slotService: {
    getScheduleSummary: vi.fn(),
    getSlots: vi.fn(),
    getSlotById: vi.fn(),
    createSlot: vi.fn(),
    updateSlot: vi.fn(),
    deleteSlot: vi.fn(),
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

function makeUser(
  role: AuthUser["role"],
  overrides?: Partial<AuthUser>
): AuthUser {
  return {
    id: `user-${role}-1`,
    name:
      role === "operator"
        ? "Dr. Ayesha Rahman"
        : role === "admin"
          ? "Tariqul Islam"
          : "Nusrat Jahan",
    email: `${role}@caresync.test`,
    profileImage: null,
    role,
    accountStatus: "active",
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

describe("Dashboard navigation utilities & breadcrumbs", () => {
  it("matches exact vs prefix navigation items accurately", () => {
    expect(
      isDashboardNavItemActive("/dashboard/patient", {
        href: "/dashboard/patient",
        match: "exact",
      })
    ).toBe(true);

    expect(
      isDashboardNavItemActive("/dashboard/patient/saved", {
        href: "/dashboard/patient",
        match: "exact",
      })
    ).toBe(false);

    expect(
      isDashboardNavItemActive("/dashboard/patient/saved", {
        href: "/dashboard/patient/saved",
        match: "prefix",
      })
    ).toBe(true);

    expect(
      isDashboardNavItemActive("/dashboard/operator/queue/6700abcd", {
        href: "/dashboard/operator/queue",
        match: "prefix",
      })
    ).toBe(true);
  });

  it("resolves clean human-readable breadcrumbs without exposing raw IDs", () => {
    expect(resolveDashboardBreadcrumbs("/dashboard/patient", "patient")).toEqual([
      { label: "Dashboard", href: "/dashboard/patient" },
      { label: "Overview" },
    ]);

    expect(resolveDashboardBreadcrumbs("/dashboard/profile", "operator")).toEqual([
      { label: "Dashboard", href: "/dashboard/operator" },
      { label: "My Profile" },
    ]);

    expect(
      resolveDashboardBreadcrumbs(
        "/dashboard/operator/queue/66f1a2b3c4d5e6f7a8b9c0d1",
        "operator"
      )
    ).toEqual([
      { label: "Dashboard", href: "/dashboard/operator" },
      { label: "Patient Queue", href: "/dashboard/operator/queue" },
      { label: "Consultation Details" },
    ]);

    expect(
      resolveDashboardBreadcrumbs("/dashboard/operator/slots", "operator")
    ).toEqual([
      { label: "Dashboard", href: "/dashboard/operator" },
      { label: "Manage Schedule" },
    ]);

    expect(
      resolveDashboardBreadcrumbs(
        "/dashboard/patient/payments/pay_6702/invoice",
        "patient"
      )
    ).toEqual([
      { label: "Dashboard", href: "/dashboard/patient" },
      { label: "Payment History", href: "/dashboard/patient/payments" },
      {
        label: "Transaction Details",
        href: "/dashboard/patient/payments/pay_6702",
      },
      { label: "Invoice Preview" },
    ]);
  });

  it("provides distinct role-specific workspaces and marks future routes unavailable", () => {
    const patientItems = getDashboardWorkspace("patient").groups.flatMap(
      (g) => g.items
    );
    const operatorItems = getDashboardWorkspace("operator").groups.flatMap(
      (g) => g.items
    );
    const adminItems = getDashboardWorkspace("admin").groups.flatMap(
      (g) => g.items
    );

    expect(patientItems.some((i) => i.href === "/dashboard/patient/saved" && i.available)).toBe(true);
    expect(patientItems.some((i) => i.href === "/dashboard/patient/appointments" && i.available)).toBe(true);
    expect(patientItems.some((i) => i.href === "/dashboard/patient/payments" && i.available)).toBe(true);
    expect(operatorItems.some((i) => i.href === "/dashboard/operator/profile" && i.available)).toBe(true);
    expect(operatorItems.some((i) => i.href === "/dashboard/operator/slots" && i.available)).toBe(true);
    expect(operatorItems.some((i) => i.href === "/dashboard/operator/queue" && i.available)).toBe(true);
    expect(operatorItems.some((i) => i.href === "/dashboard/operator/analytics" && i.available)).toBe(true);
    expect(adminItems.some((i) => i.href === "/dashboard/admin/doctors" && !i.available)).toBe(true);
  });
});

describe("DashboardShell layout, sidebar collapse persistence, mobile drawer & logout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mockPathname = "/dashboard/patient";
    mockAuthState.current = {
      user: makeUser("patient"),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
      logout: mockLogout,
    };
  });

  it("renders role navigation, breadcrumbs, and persists collapsed sidebar state in localStorage", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <DashboardShell>
        <div>Workspace Content</div>
      </DashboardShell>
    );

    expect(screen.getByText("Workspace Content")).toBeInTheDocument();
    expect(screen.getByText("Saved Specialists")).toBeInTheDocument();
    expect(screen.getByText("My Profile")).toBeInTheDocument();

    // Collapse desktop sidebar -> persists under caresync-dashboard-sidebar
    const collapseBtn = screen.getByRole("button", {
      name: /collapse sidebar/i,
    });
    await user.click(collapseBtn);

    expect(window.localStorage.getItem(DASHBOARD_SIDEBAR_STORAGE_KEY)).toBe(
      "collapsed"
    );
    expect(
      screen.getByRole("button", { name: /expand sidebar/i })
    ).toBeInTheDocument();
  });

  it("opens the mobile navigation drawer and invokes logout from sidebar footer", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <DashboardShell>
        <div>Main area</div>
      </DashboardShell>
    );

    const openMenuBtn = screen.getByRole("button", {
      name: /open dashboard menu/i,
    });
    await user.click(openMenuBtn);

    // Mobile drawer renders workspace title
    expect(
      (await screen.findAllByText("Patient Dashboard")).length
    ).toBeGreaterThanOrEqual(1);

    // Trigger logout from the sidebar action button
    const logoutButtons = screen.getAllByRole("button", { name: /log out/i });
    await user.click(logoutButtons[0]);
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});

describe("Role Overview Pages (Patient, Operator, Admin)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders PatientOverview with personalized greeting and real saved specialists count", async () => {
    mockAuthState.current = {
      user: makeUser("patient"),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
      logout: mockLogout,
    };
    vi.mocked(patientService.getPatientAnalytics).mockResolvedValueOnce({
      upcomingAppointments: 0,
      completedAppointments: 0,
      totalPaidAmount: 0,
      savedSpecialists: 1,
      pendingPayments: 0,
      nextAppointment: null,
      upcomingList: [],
      recentAppointments: [],
    });
    vi.mocked(paymentService.getPaymentSummary).mockResolvedValueOnce({
      totalPaidAmount: 0,
      paidTransactionCount: 0,
      pendingPaymentCount: 0,
      currentMonthPaidAmount: 0,
      currency: "BDT",
    });
    vi.mocked(paymentService.getPaymentHistory).mockResolvedValueOnce({
      success: true,
      message: "Loaded",
      data: [],
      meta: {
        page: 1,
        limit: 3,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    vi.mocked(savedDoctorService.getSavedSpecialists).mockResolvedValueOnce([
      { ...DEMO_CATALOG_DOCTORS[0], savedAt: "2026-12-24T00:00:00Z" },
    ]);

    renderWithProviders(<PatientOverview />);

    expect(
      await screen.findByRole("heading", {
        name: /^(good (morning|afternoon|evening)|welcome back), nusrat/i,
      })
    ).toBeInTheDocument();
    expect(await screen.findByText("1")).toBeInTheDocument();
    expect(
      screen.getByText(DEMO_CATALOG_DOCTORS[0].fullName)
    ).toBeInTheDocument();
  });

  it("renders OperatorOverview without duplicating Dr. prefix and shows live verification status", async () => {
    mockAuthState.current = {
      user: makeUser("operator", { name: "Dr. Ayesha Rahman" }),
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
      logout: mockLogout,
    };
    vi.mocked(slotService.getScheduleSummary).mockResolvedValueOnce({
      todaySlots: 0,
      availableSlots: 0,
      bookedSlots: 0,
      upcomingConsultations: 0,
    });
    vi.mocked(slotService.getSlots).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: [],
      meta: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce({
      applicationStatus: "pending",
      isVerified: false,
      rejectionReason: null,
      professionalTitle: "Senior Consultant",
      departmentId: "cardiology",
      specialization: "Cardiology",
      experience: 10,
      registrationNumber: "BMDC-1234",
      biography: "Experienced cardiologist serving patients in Dhaka.",
      medicalConditions: [],
      qualifications: [],
      city: "Dhaka",
      consultationFee: 1500,
      consultationModes: ["In-Person", "Online"],
      documents: [],
    });

    renderWithProviders(<OperatorOverview />);

    // Must NOT say "Dr. Dr. Ayesha Rahman"
    expect(
      screen.getByRole("heading", { name: "Welcome back, Dr. Ayesha Rahman" })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByText(/application under administrator review/i)
      ).toBeInTheDocument();
    });
  });

  it("renders approved OperatorOverview with live Patient Queue metrics and Next Consultation", async () => {
    mockAuthState.current = {
      user: makeUser("operator", { name: "Dr. Ayesha Rahman" }),
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
      logout: mockLogout,
    };
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce({
      applicationStatus: "approved",
      isVerified: true,
      canManageSlots: true,
      rejectionReason: null,
      professionalTitle: "Senior Consultant",
      departmentId: "cardiology",
      specialization: "Cardiology",
      experience: 12,
      registrationNumber: "BMDC-9991",
      biography: "Senior specialist cardiologist.",
      medicalConditions: [],
      qualifications: [],
      city: "Dhaka",
      consultationFee: 1500,
      consultationModes: ["In-Person", "Online"],
      documents: [],
    });
    vi.mocked(slotService.getScheduleSummary).mockResolvedValueOnce({
      todaySlots: 3,
      availableSlots: 5,
      bookedSlots: 2,
      upcomingConsultations: 2,
    });
    vi.mocked(slotService.getSlots).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: [],
      meta: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    vi.mocked(consultationService.getQueueSummary).mockResolvedValueOnce({
      date: "2026-12-28",
      scheduledCount: 4,
      presentCount: 2,
      inProgressCount: 0,
      completedCount: 1,
    });
    vi.mocked(consultationService.getQueueAppointments).mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: [
        {
          id: "apt-next-1",
          appointmentReference: "CS-Q-2001",
          patient: { id: "pat-1", name: "Nusrat Jahan", profileImage: null },
          consultationMode: "Online",
          startAt: "2026-12-28T09:00:00+06:00",
          endAt: "2026-12-28T09:30:00+06:00",
          appointmentStatus: "Confirmed",
          paymentStatus: "Paid",
          consultationProgress: "Pending",
          attendance: "Present",
        },
      ],
      meta: {
        page: 1,
        limit: 5,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    vi.mocked(analyticsService.getOperatorAnalytics).mockResolvedValueOnce({
      summary: {
        totalRevenue: 18000,
        totalAppointments: 12,
        completedAppointments: 10,
        confirmedAppointments: 1,
        pendingAppointments: 0,
        cancelledAppointments: 1,
        upcomingAppointments: 1,
        averageRating: 4.9,
        totalReviews: 8,
        paidTransactions: 11,
        currency: "BDT",
      },
      monthlyRevenue: [
        { year: 2026, month: 12, revenue: 18000, paidTransactions: 11 },
      ],
      monthlyAppointments: [
        {
          year: 2026,
          month: 12,
          totalAppointments: 12,
          completedAppointments: 10,
          cancelledAppointments: 1,
        },
      ],
      appointmentStatusDistribution: [
        { status: "Completed", count: 10 },
        { status: "Confirmed", count: 1 },
        { status: "Cancelled", count: 1 },
      ],
      recentFeedback: [],
    });

    renderWithProviders(<OperatorOverview />);

    expect(
      await screen.findByText(/next consultation/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText("Nusrat Jahan").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("৳18,000").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole("link", { name: /view full queue/i })
    ).toHaveAttribute("href", "/dashboard/operator/queue");
    expect(
      screen.getByRole("link", { name: /view full analytics/i })
    ).toHaveAttribute("href", "/dashboard/operator/analytics");
  });

  it("renders AdminOverview with honest structural stat cards and zero fake revenue numbers", () => {
    mockAuthState.current = {
      user: makeUser("admin"),
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
      logout: mockLogout,
    };

    renderWithProviders(<AdminOverview />);

    expect(
      screen.getByRole("heading", { name: /platform overview/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/doctor verification queue/i)).toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThanOrEqual(4);
  });
});
