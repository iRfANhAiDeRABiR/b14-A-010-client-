import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AdminOverview } from "@/components/dashboard/overview/admin-overview";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminAppointmentVolumeChart } from "@/features/admin/components/analytics/admin-appointment-volume-chart";
import { AppointmentStatusDistribution } from "@/features/admin/components/analytics/admin-appointment-status-chart";
import { AdminRevenueChart } from "@/features/admin/components/analytics/admin-revenue-chart";
import { AdminTopSpecialtiesChart } from "@/features/admin/components/analytics/admin-top-specialties-chart";
import { AdminUserGrowthChart } from "@/features/admin/components/analytics/admin-user-growth-chart";
import { adminAnalyticsService } from "@/features/admin/services/adminAnalytics.service";
import { adminAppointmentsService } from "@/features/admin/services/adminAppointments.service";
import { adminDoctorsService } from "@/features/admin/services/adminDoctors.service";
import { adminTicketsService } from "@/features/admin/services/adminTickets.service";
import { adminTransactionsService } from "@/features/admin/services/adminTransactions.service";
import type { AdminAnalyticsData } from "@/features/admin/types/admin-operations.types";
import { formatPercentageChange } from "@/features/admin/utils/admin-operations.utils";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";

const mockReplace = vi.fn();
let mockPathname = "/dashboard/admin";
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

vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 640, height: 240 }}>{children}</div>
    ),
  };
});

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminAnalytics.service", () => ({
  adminAnalyticsService: {
    getAnalytics: vi.fn(),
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

vi.mock("@/features/admin/services/adminDoctors.service", () => ({
  adminDoctorsService: {
    getDoctors: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminTickets.service", () => ({
  adminTicketsService: {
    getTickets: vi.fn(),
    getTicketSummary: vi.fn(),
  },
}));

vi.mock("@/features/admin/services/adminDepartments.service", () => ({
  adminDepartmentsService: {
    getDepartments: vi.fn(),
    createDepartment: vi.fn(),
    updateDepartment: vi.fn(),
    deleteDepartment: vi.fn(),
  },
}));

const ADMIN_USER: AuthUser = {
  id: "admin-analytics-1",
  name: "Irfan Admin",
  email: "irfan@caresync.test",
  role: "admin",
  profileImage: null,
  accountStatus: "active",
};

const SAMPLE_ANALYTICS: AdminAnalyticsData = {
  summary: {
    totalRevenue: 1245800,
    revenueChangePercent: 18.4,
    totalUsers: 1450,
    userGrowthPercent: 0,
    activeAppointments: 126,
    activeAppointmentsDefinition: "Pending & Confirmed consultations",
    totalDoctors: 74,
    pendingDoctorApplications: 5,
    unresolvedTickets: 12,
    activeDepartments: 7,
    suspendedUsers: 3,
    currency: "BDT",
  },
  topSpecialty: {
    departmentId: "dept-cardiology",
    slug: "cardiology",
    name: "Cardiology",
    appointmentCount: 328,
    percentage: 31.2,
    icon: "heart-pulse",
  },
  revenueTrend: [
    { period: "2026-10", revenue: 580000, verifiedPayments: 420 },
    { period: "2026-11", revenue: 665800, verifiedPayments: 495 },
  ],
  appointmentTrend: [
    {
      period: "2026-10",
      pending: 12,
      confirmed: 50,
      completed: 140,
      cancelled: 8,
    },
    {
      period: "2026-11",
      pending: 18,
      confirmed: 64,
      completed: 185,
      cancelled: 11,
    },
  ],
  appointmentStatusDistribution: [
    { status: "Pending", count: 30 },
    { status: "Confirmed", count: 114 },
    { status: "Completed", count: 325 },
    { status: "Cancelled", count: 19 },
  ],
  topSpecialties: [
    {
      departmentId: "dept-cardiology",
      slug: "cardiology",
      name: "Cardiology",
      appointmentCount: 328,
      percentage: 31.2,
      icon: "heart-pulse",
    },
    {
      departmentId: "dept-endocrinology",
      slug: "endocrinology",
      name: "Endocrinology",
      appointmentCount: 95,
      percentage: 9.0,
      icon: "activity",
    },
  ],
  userGrowth: [
    { period: "2026-11", newUsers: 112, newPatients: 98, newOperators: 14 },
  ],
  lastUpdatedAt: "2026-12-24T18:00:00.000Z",
};

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false, retryDelay: 0 },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={qc}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("Admin Platform Analytics Dashboard, Charts & Date Filtering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard/admin";
    mockSearchParams = new URLSearchParams("");
    mockAuthState.current = {
      user: ADMIN_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "admin",
    };

    vi.mocked(adminAnalyticsService.getAnalytics).mockResolvedValue(
      SAMPLE_ANALYTICS
    );
    vi.mocked(adminAppointmentsService.getAppointments).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 5, total: 0, totalPages: 1 },
    });
    vi.mocked(adminTransactionsService.getTransactions).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 5, total: 0, totalPages: 1 },
    });
    vi.mocked(adminDoctorsService.getDoctors).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 5, total: 0, totalPages: 1 },
      summary: {
        totalDoctors: 74,
        pendingApplications: 5,
        approvedDoctors: 65,
        rejectedApplications: 4,
        verifiedDoctors: 60,
        suspendedDoctors: 1,
      },
    });
    vi.mocked(adminTicketsService.getTickets).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 5, total: 0, totalPages: 1 },
      summary: { total: 20, open: 8, inProgress: 4, resolved: 8 },
    });
  });

  it("blocks non-admin visitors without firing admin analytics API calls", async () => {
    mockAuthState.current = {
      user: { ...ADMIN_USER, role: "patient" },
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    renderWithClient(
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminOverview />
      </ProtectedRoute>
    );

    expect(
      await screen.findByText(/redirecting to your dashboard/i)
    ).toBeInTheDocument();
    expect(adminAnalyticsService.getAnalytics).not.toHaveBeenCalled();
  });

  it("handles zero/null percentage formatting cleanly without NaN% or Infinity%", () => {
    expect(formatPercentageChange(null)).toEqual({
      text: "",
      direction: "unavailable",
      isPositive: null,
    });
    expect(formatPercentageChange(Number.POSITIVE_INFINITY).text).toBe("");
    expect(formatPercentageChange(Number.NaN).text).toBe("");
    expect(formatPercentageChange(0).text).toBe("0% vs previous period");
    expect(formatPercentageChange(18.4)).toEqual({
      text: "+18.4% vs previous period",
      direction: "up",
      isPositive: true,
    });
  });

  it("renders AdminOverview with personalized greeting, KPIs, dynamic specialty, and custom date validation", async () => {
    const user = userEvent.setup();
    renderWithClient(<AdminOverview />);

    expect(
      await screen.findByRole("heading", { name: /welcome back, irfan admin/i })
    ).toBeInTheDocument();
    expect(
      (await screen.findAllByText("৳1,245,800")).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("1450")).toBeInTheDocument();
    expect(screen.getByText("126")).toBeInTheDocument();
    expect(screen.getAllByText("Cardiology").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Endocrinology")).toBeInTheDocument();

    // Custom date range validation prevents start date > end date before invoking URL update
    await user.selectOptions(
      screen.getByLabelText(/select analytics reporting period/i),
      "custom"
    );
    const startInput = await screen.findByLabelText(/start date/i);
    const endInput = screen.getByLabelText(/end date/i);

    await user.clear(startInput);
    await user.type(startInput, "2026-12-20");
    await user.clear(endInput);
    await user.type(endInput, "2026-12-10");
    await user.click(
      screen.getByRole("button", { name: /apply custom range/i })
    );

    expect(
      await screen.findByText(/start date cannot occur after the end date/i)
    ).toBeInTheDocument();

    // Valid custom range submits cleanly
    await user.clear(endInput);
    await user.type(endInput, "2026-12-22");
    await user.click(
      screen.getByRole("button", { name: /apply custom range/i })
    );

    expect(mockReplace).toHaveBeenCalledWith(
      expect.stringContaining("period=custom&startDate=2026-12-20&endDate=2026-12-22"),
      { scroll: false }
    );

    // Refresh control invokes refetch cleanly
    await user.click(screen.getByRole("button", { name: /refresh/i }));
    await waitFor(() => {
      expect(adminAnalyticsService.getAnalytics).toHaveBeenCalledTimes(2);
    });
  });

  it("renders safe empty & unavailable states for charts when data totals are zero or omitted", () => {
    renderWithClient(
      <div className="space-y-4">
        <AdminRevenueChart
          data={[]}
          totalRevenue={0}
          intervalLabel="Monthly"
          periodLabel="Last 30 Days"
        />
        <AdminAppointmentVolumeChart
          data={[]}
          intervalLabel="Monthly"
          periodLabel="Last 30 Days"
        />
        <AppointmentStatusDistribution data={[]} />
        <AdminTopSpecialtiesChart data={[]} periodLabel="Last 30 Days" />
        <AdminUserGrowthChart
          data={null}
          intervalLabel="Monthly"
          periodLabel="Last 30 Days"
        />
      </div>
    );

    expect(
      screen.getAllByText("No verified revenue is available for this period.")
        .length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(
        "No appointments were recorded during the selected period."
      ).length
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByText("No specialty booking data is available yet.").length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/did not supply optional user registration trends yet/i)
    ).toBeInTheDocument();
  });
});
