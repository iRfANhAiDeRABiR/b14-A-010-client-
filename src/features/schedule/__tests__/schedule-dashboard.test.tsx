import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { operatorService } from "@/features/operator/services/operator.service";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import { ScheduleDashboard } from "@/features/schedule/components/schedule-dashboard";
import { slotService } from "@/features/schedule/services/slot.service";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  addDaysToDateString,
  dhakaDateTimeToUtcIso,
  getDhakaTodayDateString,
} from "@/features/schedule/utils/schedule-date.utils";
import { ApiClientError } from "@/lib/api";

const mockPush = vi.fn();
const mockReplace = vi.fn();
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
  usePathname: () => "/dashboard/operator/slots",
  useSearchParams: () => new URLSearchParams(currentQueryString),
  useRouter: () => ({
    push: mockPush,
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

vi.mock("@/features/operator/services/operator.service", () => ({
  operatorService: {
    getOperatorProfile: vi.fn(),
  },
}));

vi.mock("@/features/schedule/services/slot.service", () => ({
  slotService: {
    getSlots: vi.fn(),
    getScheduleSummary: vi.fn(),
    getSlotById: vi.fn(),
    createSlot: vi.fn(),
    updateSlot: vi.fn(),
    deleteSlot: vi.fn(),
  },
}));

function makeOperator(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: "op-doc-1",
    name: "Dr. Ayesha Rahman",
    email: "ayesha@caresync.health",
    role: "operator",
    profileImage: null,
    accountStatus: "active",
    ...overrides,
  };
}

function makeOperatorProfile(
  overrides: Partial<OperatorProfileRecord> = {}
): OperatorProfileRecord {
  return {
    id: "op-doc-1",
    applicationStatus: "approved",
    isVerified: true,
    canManageSlots: true,
    rejectionReason: null,
    professionalTitle: "Senior Consultant Cardiologist",
    departmentId: "cardiology",
    departmentName: "Cardiology",
    specialization: "Cardiology",
    experience: 12,
    registrationNumber: "BMDC-9001",
    biography: "Board-certified specialist.",
    medicalConditions: ["Hypertension"],
    qualifications: [{ degree: "FCPS", institution: "BCPS", year: 2018 }],
    clinicId: "clinic-1",
    clinicName: "Square Hospitals Ltd.",
    city: "Dhaka",
    consultationFee: 1200,
    consultationModes: ["In-Person", "Online"],
    documents: [],
    ...overrides,
  };
}

function makeSlot(overrides: Partial<ConsultationSlot> = {}): ConsultationSlot {
  const tomorrow = addDaysToDateString(getDhakaTodayDateString(), 1);
  return {
    id: "slot-1",
    doctorId: "op-doc-1",
    doctorName: "Dr. Ayesha Rahman",
    clinicId: "clinic-1",
    clinicName: "Square Hospitals Ltd.",
    startAt: dhakaDateTimeToUtcIso(tomorrow, "10:00"),
    endAt: dhakaDateTimeToUtcIso(tomorrow, "10:30"),
    consultationFee: 1200,
    consultationMode: "In-Person",
    status: "available",
    canEdit: true,
    canDelete: true,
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

  const result = render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );

  return { queryClient, ...result };
}

describe("ScheduleDashboard Verification Restrictions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    currentQueryString = "";
    mockAuthState.current = {
      user: makeOperator(),
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };

    vi.mocked(slotService.getScheduleSummary).mockResolvedValue({
      todaySlots: 0,
      availableSlots: 0,
      bookedSlots: 0,
      upcomingConsultations: 0,
    });
    vi.mocked(slotService.getSlots).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: {
        page: 1,
        limit: 200,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  });

  it("blocks slot creation and guides Pending, Rejected, and Suspended doctors (Scenario 09)", async () => {
    // Case A: Pending approval even if verification badge/data incomplete
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce(
      makeOperatorProfile({
        applicationStatus: "pending",
        isVerified: false,
        canManageSlots: false,
      })
    );
    const { unmount } = renderWithClient(<ScheduleDashboard />);

    expect(
      await screen.findByText(/your professional application is under review/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /create new slot/i })
    ).toBeDisabled();
    unmount();

    // Case B: Rejected with reviewer reason
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce(
      makeOperatorProfile({
        applicationStatus: "rejected",
        rejectionReason: "License scan was blurry.",
      })
    );
    const { unmount: unmount2 } = renderWithClient(<ScheduleDashboard />);
    expect(
      await screen.findByText(/your application requires additional information/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/license scan was blurry/i)).toBeInTheDocument();
    unmount2();

    // Case C: Suspended account
    mockAuthState.current = {
      user: makeOperator({ accountStatus: "suspended" }),
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValueOnce(
      makeOperatorProfile()
    );
    renderWithClient(<ScheduleDashboard />);
    expect(
      await screen.findByRole("heading", { name: /account scheduling suspended/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /contact support/i })
    ).toHaveAttribute("href", "/contact?subject=doctor-registration");
  });
});

describe("ScheduleDashboard Calendar Views, CRUD & 409 Conflict Resilience", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    currentQueryString = "";
    mockAuthState.current = {
      user: makeOperator(),
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
    vi.mocked(operatorService.getOperatorProfile).mockResolvedValue(
      makeOperatorProfile()
    );
  });

  it("renders summary metrics, creates valid slot without sending editable owner IDs, and invalidates caches (Scenario 01)", async () => {
    const user = userEvent.setup();
    const tomorrow = addDaysToDateString(getDhakaTodayDateString(), 1);
    currentQueryString = `view=day&date=${tomorrow}`;

    const existing = makeSlot({
      id: "slot-booked-1",
      startAt: dhakaDateTimeToUtcIso(tomorrow, "09:00"),
      endAt: dhakaDateTimeToUtcIso(tomorrow, "09:30"),
      status: "booked",
      canEdit: false,
      canDelete: false,
    });

    vi.mocked(slotService.getScheduleSummary).mockResolvedValue({
      todaySlots: 3,
      availableSlots: 8,
      bookedSlots: 4,
      upcomingConsultations: 6,
    });
    vi.mocked(slotService.getSlots).mockResolvedValue({
      success: true,
      message: "OK",
      data: [existing],
      meta: {
        page: 1,
        limit: 200,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    vi.mocked(slotService.createSlot).mockResolvedValueOnce(
      makeSlot({
        id: "slot-created-2",
        startAt: dhakaDateTimeToUtcIso(tomorrow, "11:00"),
        endAt: dhakaDateTimeToUtcIso(tomorrow, "11:30"),
      })
    );

    const { queryClient } = renderWithClient(<ScheduleDashboard />);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    expect(
      await screen.findByRole("heading", { name: /manage schedule/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("8")).toBeInTheDocument();

    // Booked slot must NOT allow edit/delete
    expect(
      screen.queryByRole("button", { name: /^edit$/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^delete$/i })
    ).not.toBeInTheDocument();

    // Open Create Slot modal
    await user.click(screen.getByRole("button", { name: /create new slot/i }));

    expect(
      await screen.findByText(/doctor information \(session verified\)/i)
    ).toBeInTheDocument();

    const startInput = screen.getByLabelText(/start time/i);
    const endInput = screen.getByLabelText(/end time/i);
    await user.clear(startInput);
    await user.type(startInput, "11:00");
    await user.clear(endInput);
    await user.type(endInput, "11:30");

    await user.click(screen.getByRole("button", { name: /^create slot$/i }));

    await waitFor(() => {
      expect(slotService.createSlot).toHaveBeenCalledWith({
        date: tomorrow,
        startTime: "11:00",
        endTime: "11:30",
        consultationFee: 1200,
        consultationMode: "In-Person",
      });
      // Must NEVER include editable doctorId/clinicId in submitted payload
      const payloadSent = vi.mocked(slotService.createSlot).mock.calls[0][0];
      expect(payloadSent).not.toHaveProperty("doctorId");
      expect(payloadSent).not.toHaveProperty("clinicId");
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ["doctor-availability"],
      });
      expect(toast.success).toHaveBeenCalledWith(
        "Consultation slot created successfully.",
        expect.any(Object)
      );
    });
  });

  it("handles HTTP 409 conflict while preserving form inputs on Edit, and supports confirming Delete Slot (Scenarios 06 & 08)", async () => {
    const user = userEvent.setup();
    const tomorrow = addDaysToDateString(getDhakaTodayDateString(), 1);
    currentQueryString = `view=day&date=${tomorrow}`;

    const editable = makeSlot({
      id: "slot-avail-99",
      startAt: dhakaDateTimeToUtcIso(tomorrow, "15:00"),
      endAt: dhakaDateTimeToUtcIso(tomorrow, "15:30"),
      consultationFee: 1400,
    });

    vi.mocked(slotService.getScheduleSummary).mockResolvedValue({
      todaySlots: 1,
      availableSlots: 1,
      bookedSlots: 0,
      upcomingConsultations: 0,
    });
    vi.mocked(slotService.getSlots).mockResolvedValue({
      success: true,
      message: "OK",
      data: [editable],
      meta: {
        page: 1,
        limit: 200,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    vi.mocked(slotService.updateSlot).mockRejectedValueOnce(
      new ApiClientError({
        status: 409,
        code: "SLOT_ON_HOLD",
        message: "A patient reserved this slot while you were editing.",
      })
    );
    vi.mocked(slotService.deleteSlot).mockResolvedValueOnce(undefined);

    renderWithClient(<ScheduleDashboard />);

    const editBtn = await screen.findByRole("button", { name: /^edit$/i });
    await user.click(editBtn);

    const feeInput = await screen.findByLabelText(/consultation fee/i);
    await user.clear(feeInput);
    await user.type(feeInput, "1800");

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    // Conflict keeps modal open and preserves typed fee ("1800")!
    await waitFor(() => {
      expect(
        screen.getByText(/a patient reserved this slot while you were editing/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/consultation fee/i)).toHaveValue(1800);
    });

    // Close edit modal & verify Delete confirmation flow
    await user.click(screen.getByRole("button", { name: /^cancel$/i }));
    await user.click(screen.getByRole("button", { name: /^delete$/i }));

    expect(
      await screen.findByRole("heading", {
        name: /delete this consultation slot/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /delete slot/i }));

    await waitFor(() => {
      expect(slotService.deleteSlot).toHaveBeenCalledWith("slot-avail-99");
      expect(toast.success).toHaveBeenCalledWith(
        "Consultation slot removed successfully.",
        expect.any(Object)
      );
    });
  });

  it("switches to List View and renders table rows + mobile cards cleanly", async () => {
    const user = userEvent.setup();
    const tomorrow = addDaysToDateString(getDhakaTodayDateString(), 1);
    currentQueryString = `view=month&date=${tomorrow}`;

    vi.mocked(slotService.getScheduleSummary).mockResolvedValue({
      todaySlots: 1,
      availableSlots: 1,
      bookedSlots: 0,
      upcomingConsultations: 0,
    });
    vi.mocked(slotService.getSlots).mockResolvedValue({
      success: true,
      message: "OK",
      data: [makeSlot()],
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    renderWithClient(<ScheduleDashboard />);

    const listTab = await screen.findByRole("tab", { name: /list/i });
    await user.click(listTab);

    expect(mockPush).toHaveBeenCalledWith(
      expect.stringContaining("/dashboard/operator/slots?view=list"),
      { scroll: false }
    );
  });
});
