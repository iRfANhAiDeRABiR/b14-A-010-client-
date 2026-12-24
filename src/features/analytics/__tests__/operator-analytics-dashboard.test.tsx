import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { OperatorAnalytics } from "@/features/analytics/components/operator-analytics";
import { analyticsService } from "@/features/analytics/services/analytics.service";
import type { OperatorAnalyticsData } from "@/features/analytics/types/analytics.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { operatorService } from "@/features/operator/services/operator.service";
import { ApiClientError } from "@/lib/api";

const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams("");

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
  usePathname: () => "/dashboard/operator/analytics",
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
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

vi.mock("@/features/operator/services/operator.service", () => ({
  operatorService: {
    getOperatorProfile: vi.fn(),
    submitApplication: vi.fn(),
    uploadVerificationDocument: vi.fn(),
  },
}));

vi.mock("@/features/analytics/services/analytics.service", () => ({
  analyticsService: {
    getOperatorAnalytics: vi.fn(),
  },
}));

// Light mock for ResponsiveContainer so Recharts charts render SVG/labels deterministically in JSDOM
vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({
      children,
    }: {
      children: React.ReactNode;
    }) => (
      <div style={{ width: 640, height: 270 }}>{children}</div>
    ),
  };
});

const OPERATOR_USER: AuthUser = {
  id: "doc-op-analytics-1",
  name: "Dr. Ayesha Rahman",
  email: "doctor@caresync.test",
  role: "operator",
  profileImage: null,
  accountStatus: "active",
};

const APPROVED_PROFILE = {
  id: "doc-op-analytics-1",
  applicationStatus: "approved" as const,
  isVerified: true,
  canManageSlots: true,
  rejectionReason: null,
  professionalTitle: "Senior Consultant Cardiologist",
  departmentId: "cardiology",
  departmentName: "Cardiology",
  specialization: "Cardiology",
  experience: 12,
  registrationNumber: "BMDC-SYN-2026",
  biography: "Verified specialist.",
  medicalConditions: [],
  qualifications: [{ degree: "MBBS", institution: "DMC", year: 2012 }],
  clinicName: "Square Hospitals Ltd.",
  city: "Dhaka",
  consultationFee: 1500,
  consultationModes: ["Online", "In-Person"] as ("Online" | "In-Person")[],
  documents: [],
};

function makeAnalyticsFixture(
  overrides: Partial<OperatorAnalyticsData> = {}
): OperatorAnalyticsData {
  return {
    summary: {
      totalRevenue: 125000,
      totalAppointments: 150,
      completedAppointments: 110,
      confirmedAppointments: 20,
      pendingAppointments: 10,
      cancelledAppointments: 10,
      upcomingAppointments: 18,
      averageRating: 4.8,
      totalReviews: 86,
      paidTransactions: 125,
      currency: "BDT",
    },
    monthlyRevenue: [
      { year: 2026, month: 4, revenue: 35000, paidTransactions: 35 },
      { year: 2026, month: 5, revenue: 42000, paidTransactions: 42 },
      { year: 2026, month: 6, revenue: 48000, paidTransactions: 48 },
    ],
    monthlyAppointments: [
      {
        year: 2026,
        month: 4,
        totalAppointments: 45,
        completedAppointments: 35,
        cancelledAppointments: 4,
      },
      {
        year: 2026,
        month: 5,
        totalAppointments: 50,
        completedAppointments: 36,
        cancelledAppointments: 3,
      },
      {
        year: 2026,
        month: 6,
        totalAppointments: 55,
        completedAppointments: 39,
        cancelledAppointments: 3,
      },
    ],
    appointmentStatusDistribution: [
      { status: "Completed", count: 110 },
      { status: "Confirmed", count: 20 },
      { status: "Pending", count: 10 },
      { status: "Cancelled", count: 10 },
    ],
    consultationModeDistribution: [
      { mode: "Online", count: 90 },
      { mode: "In-Person", count: 60 },
    ],
    ratingDistribution: [
      { rating: 5, count: 70 },
      { rating: 4, count: 12 },
      { rating: 3, count: 3 },
      { rating: 2, count: 1 },
      { rating: 1, count: 0 },
    ],
    recentFeedback: [
      {
        id: "fb-1",
        patientName: "Nusrat Jahan",
        rating: 5,
        comment: "Very clear consultation advice.",
        reviewedAt: "2026-06-25T10:00:00Z",
        consultationMode: "Online",
      },
    ],
    monthlyBreakdown: [
      {
        year: 2026,
        month: 4,
        totalAppointments: 45,
        completedAppointments: 35,
        cancelledAppointments: 4,
        paidTransactions: 35,
        revenue: 35000,
        averageRating: 4.7,
        reviewCount: 25,
      },
      {
        year: 2026,
        month: 5,
        totalAppointments: 50,
        completedAppointments: 36,
        cancelledAppointments: 3,
        paidTransactions: 42,
        revenue: 42000,
        averageRating: 4.8,
        reviewCount: 30,
      },
      {
        year: 2026,
        month: 6,
        totalAppointments: 55,
        completedAppointments: 39,
        cancelledAppointments: 3,
        paidTransactions: 48,
        revenue: 48000,
        averageRating: 4.9,
        reviewCount: 31,
      },
    ],
    comparison: {
      previousLabel: "preceding 6 months",
      revenue: { current: 125000, previous: 100000 },
      appointments: { current: 150, previous: 120 },
      completed: { current: 110, previous: 90 },
      averageRating: { current: 4.8, previous: 4.6 },
    },
    period: {
      dateFrom: "2026-01-01",
      dateTo: "2026-06-30",
      groupBy: "month",
      timezone: "Asia/Dhaka",
    },
    ...overrides,
  };
}

function renderWithProviders(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, retryDelay: 0 },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("OperatorAnalytics Dashboard, Authorization, Empty States & Export", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams("");
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValue(
      APPROVED_PROFILE
    );
  });

  it("Journeys 01 & 08: renders analytics KPIs, charts, ratings, feedback, breakdown table, and exports aggregate CSV cleanly", async () => {
    const user = userEvent.setup();
    vi.mocked(analyticsService.getOperatorAnalytics).mockResolvedValue(
      makeAnalyticsFixture()
    );

    const createObjectUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:caresync-csv");
    const revokeObjectUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    renderWithProviders(<OperatorAnalytics />);

    expect(
      await screen.findByRole("heading", { name: /analytics & earnings/i })
    ).toBeInTheDocument();
    expect((await screen.findAllByText("৳125,000")).length).toBeGreaterThanOrEqual(
      1
    );
    expect(screen.getAllByText("150").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("4.8 / 5").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/based on 86 reviews/i)).toBeInTheDocument();
    expect(screen.getByText("Nusrat Jahan")).toBeInTheDocument();

    // Refresh works without clearing data
    await user.click(
      screen.getByRole("button", { name: /refresh analytics data/i })
    );
    await waitFor(() => {
      expect(analyticsService.getOperatorAnalytics).toHaveBeenCalledTimes(2);
    });

    // Export CSV
    await user.click(
      screen.getByRole("button", {
        name: /export aggregate csv earnings report/i,
      })
    );
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });

  it("Journey 04 & Null Ratings: displays onboarding prompt for unapproved/suspended accounts and truthful empty states for zero activity/reviews", async () => {
    // 1) Suspended operator blocked BEFORE hitting /api/analytics/operator
    mockAuthState.current = {
      user: { ...OPERATOR_USER, accountStatus: "suspended" },
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };

    const { unmount } = renderWithProviders(<OperatorAnalytics />);
    expect(
      await screen.findByRole("heading", {
        name: /account scheduling suspended/i,
      })
    ).toBeInTheDocument();
    expect(analyticsService.getOperatorAnalytics).not.toHaveBeenCalled();
    unmount();

    // 2) Active approved new doctor with 0 appointments
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    mockSearchParams = new URLSearchParams("period=allTime");
    vi.mocked(analyticsService.getOperatorAnalytics).mockResolvedValueOnce(
      makeAnalyticsFixture({
        summary: {
          totalRevenue: 0,
          totalAppointments: 0,
          completedAppointments: 0,
          confirmedAppointments: 0,
          pendingAppointments: 0,
          cancelledAppointments: 0,
          upcomingAppointments: 0,
          averageRating: null,
          totalReviews: 0,
          paidTransactions: 0,
          currency: "BDT",
        },
        monthlyRevenue: [],
        monthlyAppointments: [],
        appointmentStatusDistribution: [],
        consultationModeDistribution: [],
        ratingDistribution: [],
        recentFeedback: [],
        monthlyBreakdown: [],
      })
    );

    renderWithProviders(<OperatorAnalytics />);
    expect(
      await screen.findByText(/your consultation activity will appear here/i)
    ).toBeInTheDocument();
  });

  it("Journey 03 & Zero Ratings: supports custom date range URL sync, shows 'No ratings yet', and preserves confirmed data on refresh error", async () => {
    const user = userEvent.setup();
    mockSearchParams = new URLSearchParams(
      "period=custom&dateFrom=2026-01-01&dateTo=2026-06-30"
    );

    vi.mocked(analyticsService.getOperatorAnalytics)
      .mockResolvedValueOnce(
        makeAnalyticsFixture({
          summary: {
            totalRevenue: 15000,
            totalAppointments: 10,
            completedAppointments: 8,
            confirmedAppointments: 1,
            pendingAppointments: 1,
            cancelledAppointments: 0,
            upcomingAppointments: 1,
            averageRating: null,
            totalReviews: 0,
            paidTransactions: 10,
            currency: "BDT",
          },
          ratingDistribution: [],
          recentFeedback: [],
        })
      )
      .mockRejectedValue(
        new ApiClientError({
          status: 500,
          message: "Temporary aggregation failure",
        })
      );

    renderWithProviders(<OperatorAnalytics />);

    expect(
      await screen.findByText("No ratings yet")
    ).toBeInTheDocument();
    expect(screen.queryByText("0.0 / 5")).not.toBeInTheDocument();

    // Verify custom range restored to API call
    expect(analyticsService.getOperatorAnalytics).toHaveBeenCalledWith(
      expect.objectContaining({
        dateFrom: "2026-01-01",
        dateTo: "2026-06-30",
      }),
      expect.any(AbortSignal)
    );

    // Failed manual refresh keeps confirmed ৳15,000 visible with stale warning banner
    await user.click(
      screen.getByRole("button", { name: /refresh analytics data/i })
    );

    expect(
      await screen.findByText(/showing the last confirmed aggregate report/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText("৳15,000").length).toBeGreaterThanOrEqual(1);
  });
});
